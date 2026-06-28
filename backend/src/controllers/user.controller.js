import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/apiResponse.js';
import userService from '../services/user.service.js';
import { HTTP_STATUS } from '../constants/index.js';

/**
 * Controller handling user-related requests.
 * Business logic is stubbed out for scaffolding.
 */
class UserController {
  /**
   * Register user handler
   */
  register = catchAsync(async (req, res) => {
    const { name, email, password } = req.body;
    const user = await userService.createUser({ name, email, password });

    new ApiResponse(
      HTTP_STATUS.CREATED,
      { user: { id: user.id, name: user.name, email: user.email } },
      'User registered successfully (scaffold stub)'
    ).send(res);
  });

  /**
   * Login user handler
   */
  login = catchAsync(async (req, res) => {
    const { email } = req.body;

    new ApiResponse(
      HTTP_STATUS.OK,
      { token: 'placeholder-jwt-token', user: { email } },
      'User logged in successfully (scaffold stub)'
    ).send(res);
  });
}

export default new UserController();
