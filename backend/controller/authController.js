const User = require('../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({ name, email, password: hashedPassword });
    res.status(201).json({
      message: 'user registered successfully', user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email

      }
    });
  }
  catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }


}
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(400).json({ message: 'Invalid email or password' });

    }
    const isPasswordValid = await bcrypt.compare(password, existingUser.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid email or password' });

    }
    const token = jwt.sign({
      id: existingUser._id
    }, process.env.JWT_SECRET, {
      expiresIn: '2d'
    })
    res.status(200).json({
      message: 'user logged in successfully',
      token,
      user: {
        id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email
      }
    })


  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}


module.exports = { registerUser, loginUser };