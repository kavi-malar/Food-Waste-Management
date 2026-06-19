

const Menu = require("../models/Menu");
exports.getMenuByDate = async (req, res) => {

  try {

    const { date, meal_type } = req.query;

    const start = new Date(date);
    start.setHours(0,0,0,0);

    const end = new Date(date);
    end.setHours(23,59,59,999);

    const menu = await Menu.findOne({
      date: { $gte: start, $lte: end },
      meal_type: meal_type
    });

    if (!menu) {
      return res.status(404).json({
        message: "Menu not found"
      });
    }

    res.json(menu);

  } catch (error) {

    res.status(500).json({
      error: error.message
    });

  }

};

// Admin creates menu
exports.createMenu = async (req, res) => {
    try {

        const existing = await Menu.findOne({
  date: req.body.date,
  meal_type: req.body.meal_type
});

if(existing){
  return res.status(400).json({
    message:"Menu already exists for this meal"
  });
}
        const menu = await Menu.create({
            date: req.body.date,
            meal_type: req.body.meal_type,
            items: req.body.items
        });

        res.status(201).json({
            success: true,
            message: "Menu created successfully",
            data: menu
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all menus
exports.getAllMenus = async (req, res) => {
    try {
        const menus = await Menu.find()
            .sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: menus.length,
            data: menus
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};