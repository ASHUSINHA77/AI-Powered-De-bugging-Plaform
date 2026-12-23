import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../../lib/db/src/schema/index.js";
import { debugSessionsTable, analysisResultsTable } from "../../lib/db/src/schema/index.js";
import bcrypt from "bcryptjs";

if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEMO_SEED !== "yes") {
  throw new Error("Demo seeding requires ALLOW_DEMO_SEED=yes in a development environment");
}

const { Pool } = pg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

const DEMO_EMAIL = "demo@debugai.dev";
const DEMO_PASSWORD = "demo1234";

async function seed() {
  console.log("Seeding demo data...");

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const [user] = await db
    .insert(schema.usersTable)
    .values({ email: DEMO_EMAIL, passwordHash })
    .onConflictDoUpdate({
      target: schema.usersTable.email,
      set: { passwordHash },
    })
    .returning();

  console.log(`User: ${user.email} (id=${user.id})`);

  const now = new Date();
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000);
  const hoursAgo = (n: number) => new Date(now.getTime() - n * 3600000);

  const sessions = await db
    .insert(debugSessionsTable)
    .values([
      {
        userId: user.id,
        title: "NullPointerException in user service",
        language: "java",
        code: `public class UserService {
    private UserRepository repo;

    public User getUser(Long id) {
        User user = repo.findById(id);
        return user.getName(); // NPE here
    }
}`,
        errorMessage: `java.lang.NullPointerException: Cannot invoke "User.getName()" because "user" is null
\tat UserService.getUser(UserService.java:6)`,
        status: "analyzed",
        createdAt: daysAgo(3),
        updatedAt: daysAgo(3),
      },
      {
        userId: user.id,
        title: "Async/await TypeError in Node.js",
        language: "javascript",
        code: `async function fetchData(url) {
  const response = fetch(url);
  const data = response.json();
  return data;
}`,
        errorMessage: `TypeError: response.json is not a function
    at fetchData (app.js:3:22)`,
        status: "analyzed",
        createdAt: daysAgo(2),
        updatedAt: daysAgo(2),
      },
      {
        userId: user.id,
        title: "Python list index out of range",
        language: "python",
        code: `def get_last_items(lst, n):
    result = []
    for i in range(n):
        result.append(lst[len(lst) - i])
    return result

print(get_last_items([1, 2, 3], 3))`,
        errorMessage: `IndexError: list index out of range
  File "script.py", line 4, in get_last_items`,
        status: "analyzed",
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
      },
      {
        userId: user.id,
        title: "SQL GROUP BY missing column",
        language: "sql",
        code: `SELECT user_id, COUNT(*) as total, name
FROM orders
GROUP BY user_id;`,
        errorMessage: `ERROR: column "name" must appear in the GROUP BY clause or be used in an aggregate function
LINE 1: SELECT user_id, COUNT(*) as total, name`,
        status: "analyzed",
        createdAt: hoursAgo(6),
        updatedAt: hoursAgo(6),
      },
      {
        userId: user.id,
        title: "React state not updating on multiple calls",
        language: "typescript",
        code: `const [count, setCount] = useState(0);

function handleClick() {
  setCount(count + 1);
  setCount(count + 1);
  setCount(count + 1);
  console.log(count); // still shows 0
}`,
        errorMessage: `Expected count to be 3 after three increments, but console.log shows 0`,
        status: "pending",
        createdAt: hoursAgo(5),
        updatedAt: hoursAgo(5),
      },
      {
        userId: user.id,
        title: "Go nil pointer dereference after loop",
        language: "go",
        code: `func printList(n *Node) {
    for n != nil {
        fmt.Println(n.Value)
        n = n.Next
    }
    fmt.Println(n.Value) // n is nil here
}`,
        errorMessage: `runtime error: invalid memory address or nil pointer dereference
[signal SIGSEGV: segmentation violation]`,
        status: "pending",
        createdAt: hoursAgo(1),
        updatedAt: hoursAgo(1),
      },
    ])
    .returning();

  console.log(`Inserted ${sessions.length} debug sessions`);

  const analyzed = sessions.filter((s) => s.status === "analyzed");

  const analyses = [
    {
      sessionId: analyzed[0].id,
      rootCause:
        "`repo.findById(id)` returns `null` when no user is found, but the code tries to call `.getName()` on the result without a null check. The Java type system does not prevent calling methods on null references — this only fails at runtime.",
      fixedCode: `public class UserService {
    private UserRepository repo;

    public User getUser(Long id) {
        User user = repo.findById(id);
        if (user == null) {
            throw new IllegalArgumentException("User not found: " + id);
        }
        return user.getName();
    }
}`,
      explanation:
        "When a method returns null (nothing found), trying to use that null value as if it were a real object causes a NullPointerException. Think of it like trying to call someone on a phone number that doesn't exist. The fix is to check whether the value is null before using it, and handle the 'not found' case explicitly — either by throwing an error or returning a default value.",
    },
    {
      sessionId: analyzed[1].id,
      rootCause:
        "`fetch()` is asynchronous and returns a Promise, but the code is missing `await` on both the fetch call and the `.json()` call. Without `await`, `response` is a Promise object, not the actual response — so `.json()` doesn't exist on it.",
      fixedCode: `async function fetchData(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(\`HTTP error: \${response.status}\`);
  }
  const data = await response.json();
  return data;
}`,
      explanation:
        "The `fetch` function doesn't give you the data immediately — it gives you a 'promise' to deliver it later. You need to `await` it to actually wait for the data to arrive. The same applies to `.json()`, which also reads the response body asynchronously. Missing `await` is one of the most common beginner bugs in JavaScript.",
    },
    {
      sessionId: analyzed[2].id,
      rootCause:
        "The off-by-one error is in the index calculation: `lst[len(lst) - i]` when `i=0` evaluates to `lst[3]`, which is out of range for a 3-element list (valid indices are 0–2). The correct formula should be `lst[len(lst) - 1 - i]` to start from the last element.",
      fixedCode: `def get_last_items(lst, n):
    result = []
    for i in range(n):
        result.append(lst[len(lst) - 1 - i])
    return result

print(get_last_items([1, 2, 3], 3))  # [3, 2, 1]`,
      explanation:
        "Python lists are zero-indexed, meaning a list with 3 items has indices 0, 1, and 2 — there is no index 3. The bug is a classic off-by-one error: subtracting `i` (which starts at 0) from the length gives an index one past the end. The fix is to also subtract 1 so you start at the last valid position.",
    },
    {
      sessionId: analyzed[3].id,
      rootCause:
        "In SQL, every column in the SELECT list must either be in the GROUP BY clause or wrapped in an aggregate function (like SUM, COUNT, MAX, etc.). `name` is neither — the database can't decide which `name` to show when multiple rows are collapsed into one group.",
      fixedCode: `-- Option 1: include name in GROUP BY (if name is consistent per user_id)
SELECT user_id, name, COUNT(*) as total
FROM orders
GROUP BY user_id, name;

-- Option 2: use an aggregate if name may vary
SELECT user_id, MAX(name) as name, COUNT(*) as total
FROM orders
GROUP BY user_id;`,
      explanation:
        "GROUP BY collapses many rows into one. When multiple rows become one, the database doesn't know which value to show for columns not in the group — so it refuses. Either include `name` in the GROUP BY (telling the database to group by both columns), or use an aggregate function like MAX(name) to pick one value from the group.",
    },
  ];

  await db.insert(analysisResultsTable).values(analyses);
  console.log(`Inserted ${analyses.length} analysis results`);
  console.log("\nDone! Login with:");
  console.log(`  Email:    ${DEMO_EMAIL}`);
  console.log(`  Password: ${DEMO_PASSWORD}`);

  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
