
const Hostel = require("../models/Hostel");

exports.createHostel = async (req, res) => {
    try {
        const hostel = await Hostel.create(req.body);
        res.status(201).json({
            success: true,
            data: hostel
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAllHostels= async (req, res) => {
    try{
    const hostels = await Hostel.find();
    res.json(hostels);
    }
    catch(error)
    {
        res.status(500).json({message:error.message});
    }
}
