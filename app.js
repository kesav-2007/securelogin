const express = require("express");
const bcrypt = require("bcrypt");
const fs = require("fs");

const app = express();
app.use(express.urlencoded({ extended: true }));

// Register Page
app.get("/register", (req, res) => {
  res.send(`
    <h2>Register</h2>
    <form method="POST">
      <input type="email" name="email" placeholder="Email" required><br><br>
      <input type="password" name="password" placeholder="Password" required><br><br>
      <button type="submit">Register</button>
    </form>
    <br>
    <a href="/login">Go to Login</a>
  `);
});

// Register User
app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  let users = JSON.parse(fs.readFileSync("users.json"));

  const userExists = users.find(
    (u) => u.email === email
  );

  if (userExists) {
    return res.send("User already exists!");
  }

  const hashedPassword =
    await bcrypt.hash(password, 10);

  users.push({
    email,
    password: hashedPassword
  });

  fs.writeFileSync(
    "users.json",
    JSON.stringify(users, null, 2)
  );

  res.send(
    "Registration Successful! <br><a href='/login'>Login</a>"
  );
});

// Login Page
app.get("/login", (req, res) => {
  res.send(`
    <h2>Login</h2>
    <form method="POST">
      <input type="email" name="email" placeholder="Email" required><br><br>
      <input type="password" name="password" placeholder="Password" required><br><br>
      <button type="submit">Login</button>
    </form>
  `);
});

// Login User
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  let users = JSON.parse(fs.readFileSync("users.json"));

  const user = users.find(
    (u) => u.email === email
  );

  if (!user) {
    return res.send("User not found!");
  }

  const match = await bcrypt.compare(
    password,
    user.password
  );

  if (match) {
    res.send(`
      <h1>Login Successful 🎉</h1>
      <h3>Welcome ${email}</h3>
    `);
  } else {
    res.send("Wrong Password!");
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});