const cron=require("node-cron");
const MealStatus=require("../models/MealStatus");

// FIX (Issue 3): added timezone option — was running in server's local time (UTC on most
// cloud hosts), causing it to fire at the wrong hour for IST (UTC+5:30).
cron.schedule("0 23 * * *",async()=>{

console.log("[AUTO-NOT-REPORTED] Checking not reported students at", new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }));

const records=await MealStatus.find({

status:"present"

});

for(let r of records){

r.status="not_reported";

await r.save();

}

console.log(`[AUTO-NOT-REPORTED] Updated ${records.length} record(s) to not_reported`);

},{ timezone: "Asia/Kolkata" });