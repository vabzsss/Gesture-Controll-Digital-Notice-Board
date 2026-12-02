const path = require('path');
const fs = require('fs');
const readline = require('readline');

// 1. Resolve paths (support running from root or backend folder)
const rootDir = __dirname;
const backendDir = fs.existsSync(path.join(rootDir, 'backend'))
  ? path.join(rootDir, 'backend')
  : rootDir;

const envPath = fs.existsSync(path.join(backendDir, '.env'))
  ? path.join(backendDir, '.env')
  : path.join(rootDir, '.env');

const backendModules = path.join(backendDir, 'node_modules');

function getModule(name) {
  try {
    return require(name);
  } catch (e) {
    return require(path.join(backendModules, name));
  }
}

const dotenv = getModule('dotenv');
const mongoose = getModule('mongoose');
const bcrypt = getModule('bcryptjs');

// Load environment variables
dotenv.config({ path: envPath });

const Admin = require(path.join(backendDir, 'models', 'Admin'));

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/gesture_notice_board';

function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  return new Promise((resolve) => {
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans.trim());
    });
  });
}

async function main() {
  console.log('\n=================================================');
  console.log('   CREATE / REGISTER NEW ADMIN SCRIPT');
  console.log('=================================================\n');

  // Parse command-line arguments
  let args = process.argv.slice(2);
  let name = args[0];
  let email = args[1];
  let password = args[2];

  // If user passed concatenated string or insufficient args, ask interactively
  const isValidEmail = (str) => typeof str === 'string' && str.includes('@') && str.includes('.');

  if (!name || !email || !password || !isValidEmail(email)) {
    console.log('Parameters missing or prompt mode detected. Please enter details:');
    if (!name || (args.length === 1 && !isValidEmail(email))) {
      name = await askQuestion(' Enter Admin Name (e.g. Vaibhav): ');
    }
    if (!isValidEmail(email)) {
      email = await askQuestion(' Enter Admin Email (e.g. vabz@gmail.com): ');
    }
    if (!password) {
      password = await askQuestion(' Enter Admin Password (e.g. Pass@123): ');
    }
  }

  if (!name || !email || !password) {
    console.error('\n Error: Name, Email, and Password are all required!');
    process.exit(1);
  }

  email = email.toLowerCase().trim();

  try {
    console.log(`\n Connecting to Database...`);
    await mongoose.connect(MONGO_URI);
    console.log(' Connected to MongoDB Atlas Cloud Database.');

    const existingAdmin = await Admin.findOne({ email });
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    if (existingAdmin) {
      console.log(`\n Admin with email '${email}' already exists. Updating password...`);
      existingAdmin.name = name;
      existingAdmin.passwordHash = hashedPassword;
      existingAdmin.password = hashedPassword;
      await existingAdmin.save();
      console.log(' Admin credentials updated successfully!');
    } else {
      await Admin.create({
        name,
        email,
        passwordHash: hashedPassword,
        password: hashedPassword,
        role: 'admin'
      });
      console.log(' New Admin created successfully!');
    }

    console.log('\n=================================================');
    console.log('           ADMIN ACCOUNT DETAILS');
    console.log('=================================================');
    console.log(` Name:     ${name}`);
    console.log(` Email:    ${email}`);
    console.log(` Password: ${password}`);
    console.log(` Role:     admin`);
    console.log('=================================================');
    console.log('\n Aap ab browser me is naye Email aur Password se');
    console.log(' Admin Dashboard (http://localhost:5173/admin/login) par login kar sakte hain!\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('\n Failed to create admin:', err.message);
    process.exit(1);
  }
}

main();

