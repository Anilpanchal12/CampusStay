const User = require('./User');
const SystemSettings = require('./SystemSettings');
const Room = require('./Room');
const Bed = require('./Bed');
const RoomRequest = require('./RoomRequest');
const LeaveRequest = require('./LeaveRequest');
const Fee = require('./Fee');
const Complaint = require('./Complaint');
const MessMenu = require('./MessMenu');
const MealSkip = require('./MealSkip');
const SpecialMealRequest = require('./SpecialMealRequest');
const FoodFeedback = require('./FoodFeedback');
const ExitRequest = require('./ExitRequest');

Room.hasMany(Bed, { foreignKey: 'roomId', as: 'beds' });
Bed.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });
User.hasOne(Bed, { foreignKey: 'studentId', as: 'bed' });
Bed.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
User.belongsTo(Bed, { foreignKey: 'previousBedId', as: 'previousBed', constraints: false });

for (const [Model, alias] of [
  [RoomRequest, 'roomRequests'], [LeaveRequest, 'leaveRequests'], [Fee, 'fees'], [Complaint, 'complaints'],
  [MealSkip, 'mealSkips'], [SpecialMealRequest, 'specialMealRequests'], [FoodFeedback, 'foodFeedback'], [ExitRequest, 'exitRequests']
]) {
  User.hasMany(Model, { foreignKey: 'studentId', as: alias });
  Model.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
}

module.exports = {
  User, SystemSettings, Room, Bed, RoomRequest, LeaveRequest, Fee, Complaint,
  MessMenu, MealSkip, SpecialMealRequest, FoodFeedback, ExitRequest
};
