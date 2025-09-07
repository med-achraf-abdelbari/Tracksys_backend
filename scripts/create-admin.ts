import * as mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as readline from 'readline';
import { User, UserSchema } from '../src/schemas/user.schema';
import { UserRole } from '../src/common/enums';

async function createAdmin() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const question = (query: string): Promise<string> => {
    return new Promise((resolve) => {
      rl.question(query, resolve);
    });
  };

  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/traksys';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Create User model
    const UserModel = mongoose.model('User', UserSchema);

    // Prompt for email
    const email = await question('Enter admin email: ');
    if (!email || !email.includes('@')) {
      console.error('Invalid email address');
      process.exit(1);
    }

    // Check if user already exists
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      console.error('User with this email already exists');
      process.exit(1);
    }

    // Prompt for password
    const password = await question('Enter admin password (min 6 characters): ');
    if (!password || password.length < 6) {
      console.error('Password must be at least 6 characters long');
      process.exit(1);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user
    const adminUser = new UserModel({
      username: email.split('@')[0], // Use email prefix as username
      email,
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      isActive: true,
    });

    await adminUser.save();
    console.log('Admin user created successfully!');
    console.log(`Email: ${email}`);
    console.log(`Role: ${UserRole.ADMIN}`);

  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    rl.close();
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

createAdmin();
