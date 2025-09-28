const User = require("../models/User");

exports.getSignup = (req, res) => {
  res.render("signup", { userId: null });
};

exports.postSignup = async (req, res) => {
  try {
    const { fullname, email, password, role, phone } = req.body;

    if (!fullname || !email || !password || !role || !phone) {
      return res.json({ success: false, message: "All fields are required" });
    }
    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.json({ success: false, message: "Email already registered" });
    }

    const newUser = new User({
      userId: "U-" + Date.now(),
      fullname,
      email,
      password,
      role,
      phone,
    });

    await newUser.save();
    return res.json({ success: true, message: "User registered successfully" });
  } catch (err) {
    console.error("Signup error:", err);
    return res.json({ success: false, message: "Server error" });
  }
};

exports.getLogin = (req, res) => {
  res.render("login", { userId: null });
};

exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({
        success: false,
        message: "No account found with that email",
      });
    }
    if (user.password !== password) {
      return res.json({ success: false, message: "Incorrect password" });
    }

    req.session.userMongoId = user._id;
    req.session.userId = user.userId;
    req.session.fullname = user.fullname;
    req.session.email = user.email;
    req.session.role = user.role;

    return res.json({ success: true, message: "Login successful" });
  } catch (err) {
    console.error("Login error:", err);
    return res.json({ success: false, message: "Server error" });
  }
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ success: false, message: "Server error" });
    }
    res.clearCookie("connect.sid");
    return res.redirect("/login-34676031");
  });
};
