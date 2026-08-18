const bcrypt = require('bcrypt');
const { Room, Bed, MessMenu, User } = require('../models');

const menuDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

async function seedHostelData() {
  if (await Room.count() === 0) {
    const blocks = ['Block A (Boys)', 'Block B (Boys)', 'Block C (Girls)'];
    for (const block of blocks) {
      for (const floor of [1, 2, 3]) {
        for (let index = 1; index <= 10; index += 1) {
          const roomType = index <= 2 ? 'Single Room' : index <= 7 ? 'Double Sharing' : 'Triple Sharing';
          const capacity = index <= 2 ? 1 : index <= 7 ? 2 : 3;
          const room = await Room.create({ block, floor, roomNumber: `${floor}${String(index).padStart(2, '0')}`, roomType, capacity });
          await Bed.bulkCreate(['A', 'B', 'C'].slice(0, capacity).map((bedLabel) => ({ roomId: room.id, bedLabel })));
        }
      }
    }
  }

  if (await MessMenu.count() === 0) {
    await MessMenu.bulkCreate(menuDays.map((day) => ({ day, breakfast: 'Poha & Tea', lunch: 'Roti, Dal, Rice, Sabzi', dinner: 'Khichdi Kadhi' })));
  }

  const warden = await User.findOne({ where: { email: 'warden@hostel.com' } });
  if (!warden) {
    const password = await bcrypt.hash('warden123A', Number(process.env.BCRYPT_ROUNDS || 12));
    await User.create({ name: 'Chief Warden', email: 'warden@hostel.com', password, role: 'warden' });
  }
}

module.exports = { seedHostelData };
