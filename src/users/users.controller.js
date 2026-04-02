import usersService from './users.service.js';

export const getAllUsers = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const result = await usersService.getAllUsers(page, limit);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await usersService.getUserById(req.params.id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const updatedUser = await usersService.updateUserStatus(req.params.id, req.body);
    res.status(200).json({ success: true, data: updatedUser });
  } catch (error) {
    next(error);
  }
};

export const deactivateUser = async (req, res, next) => {
  try {
    await usersService.deactivateUser(req.params.id);
    res.status(200).json({ success: true, data: { message: 'User deactivated successfully' } });
  } catch (error) {
    next(error);
  }
};
