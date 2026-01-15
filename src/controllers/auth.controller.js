

exports.RegisterUser = async (req, res) => {
    const { username, email, password } = req.body;
    try{
        const user = new User({ username, email, password });
        await user.save();
        res.status(201).json({ message: "USer registered successfully" });
    }catch(err) {
        res.status(400).json({ message: err.message });
    }
};

exports.LoginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            {id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(200).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            },
        });
    }catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = router;