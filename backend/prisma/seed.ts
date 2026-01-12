// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import * as bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // ============================================================================
  // USERS
  // ============================================================================
  console.log('👤 Creating users...');

  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@soalan.my' },
    update: {},
    create: {
      email: 'superadmin@soalan.my',
      username: 'superadmin',
      password: await bcryptjs.hash('super123', 10),
      nama: 'Super Administrator',
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });
  console.log('✓ Super Admin created:', superAdmin.email);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@soalan.my' },
    update: {},
    create: {
      email: 'admin@soalan.my',
      username: 'admin',
      password: await bcryptjs.hash('admin123', 10),
      nama: 'Administrator',
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log('✓ Admin created:', adminUser.email);

  const jsuBuilder = await prisma.user.upsert({
    where: { email: 'jsu@soalan.my' },
    update: {},
    create: {
      email: 'jsu@soalan.my',
      username: 'jsu',
      password: await bcryptjs.hash('jsu123', 10),
      nama: 'JSU Developer',
      role: 'PEMBANGUN_JSU',
      isActive: true,
    },
  });
  console.log('✓ JSU Builder created:', jsuBuilder.email);

  const itemCreator = await prisma.user.upsert({
    where: { email: 'item@soalan.my' },
    update: {},
    create: {
      email: 'item@soalan.my',
      username: 'itemcreator',
      password: await bcryptjs.hash('item123', 10),
      nama: 'Item Creator',
      role: 'PEMBANGUN_ITEM_SOALAN',
      isActive: true,
    },
  });
  console.log('✓ Item Creator created:', itemCreator.email);

  const validator = await prisma.user.upsert({
    where: { email: 'validator@soalan.my' },
    update: {},
    create: {
      email: 'validator@soalan.my',
      username: 'validator',
      password: await bcryptjs.hash('validator123', 10),
      nama: 'Validator',
      role: 'PENGAJAR_VALIDATOR',
      isActive: true,
    },
  });
  console.log('✓ Validator created:', validator.email);

  const setBuilder = await prisma.user.upsert({
    where: { email: 'setbuilder@soalan.my' },
    update: {},
    create: {
      email: 'setbuilder@soalan.my',
      username: 'setbuilder',
      password: await bcryptjs.hash('set123', 10),
      nama: 'Set Builder',
      role: 'PEMBANGUN_SET_SOALAN',
      isActive: true,
    },
  });
  console.log('✓ Set Builder created:', setBuilder.email);

  // ============================================================================
  // DYNAMIC ROLES & PERMISSIONS
  // ============================================================================
  console.log('🔐 Creating roles and permissions...');

  const adminRole = await prisma.role.upsert({
    where: { name: 'Administrator' },
    update: {},
    create: {
      name: 'Administrator',
      description: 'Full access to all modules',
      isSystem: true,
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: 'Manager' },
    update: {},
    create: {
      name: 'Manager',
      description: 'Can view and approve items',
      isSystem: false,
    },
  });

  const editorRole = await prisma.role.upsert({
    where: { name: 'Editor' },
    update: {},
    create: {
      name: 'Editor',
      description: 'Can create and edit content',
      isSystem: false,
    },
  });

  console.log('✓ Roles created');

  // Create permissions for Administrator role
  await prisma.rolePermission.createMany({
    data: [
      { roleId: adminRole.id, module: 'DASHBOARD', action: 'VIEW' },
      { roleId: adminRole.id, module: 'USERS', action: 'VIEW' },
      { roleId: adminRole.id, module: 'USERS', action: 'CREATE' },
      { roleId: adminRole.id, module: 'USERS', action: 'EDIT' },
      { roleId: adminRole.id, module: 'USERS', action: 'DELETE' },
      { roleId: adminRole.id, module: 'ROLES', action: 'VIEW' },
      { roleId: adminRole.id, module: 'MODUL', action: 'VIEW' },
      { roleId: adminRole.id, module: 'MODUL', action: 'CREATE' },
      { roleId: adminRole.id, module: 'MODUL', action: 'EDIT' },
    ],
    skipDuplicates: true,
  });

  // Create permissions for Manager role
  await prisma.rolePermission.createMany({
    data: [
      { roleId: managerRole.id, module: 'DASHBOARD', action: 'VIEW' },
      { roleId: managerRole.id, module: 'ITEM_BANK', action: 'VIEW' },
      { roleId: managerRole.id, module: 'ITEM_BANK', action: 'APPROVE' },
      { roleId: managerRole.id, module: 'VALIDATION', action: 'VIEW' },
      { roleId: managerRole.id, module: 'VALIDATION', action: 'APPROVE' },
    ],
    skipDuplicates: true,
  });

  // Create permissions for Editor role
  await prisma.rolePermission.createMany({
    data: [
      { roleId: editorRole.id, module: 'DASHBOARD', action: 'VIEW' },
      { roleId: editorRole.id, module: 'ITEM_BANK', action: 'VIEW' },
      { roleId: editorRole.id, module: 'ITEM_BANK', action: 'CREATE' },
      { roleId: editorRole.id, module: 'ITEM_BANK', action: 'EDIT' },
    ],
    skipDuplicates: true,
  });

  console.log('✓ Permissions assigned to roles');

  // ============================================================================
  // MASTER DATA - NOSS
  // ============================================================================
  console.log('📚 Creating NOSS data...');

  const noss1 = await prisma.noss.upsert({
    where: { kod: 'NOSS-2019-01' },
    update: {},
    create: {
      kod: 'NOSS-2019-01',
      nama: 'Teknologi Maklumat & Komunikasi',
    },
  });
  console.log('✓ NOSS created:', noss1.kod);

  const noss2 = await prisma.noss.upsert({
    where: { kod: 'NOSS-2019-02' },
    update: {},
    create: {
      kod: 'NOSS-2019-02',
      nama: 'Sains & Matematik',
    },
  });
  console.log('✓ NOSS created:', noss2.kod);

  // ============================================================================
  // COURSES (KURSUS)
  // ============================================================================
  console.log('📖 Creating courses...');

  const kursus1 = await prisma.kursus.upsert({
    where: { kod: 'KURS-DIA-001' },
    update: {},
    create: {
      kod: 'KURS-DIA-001',
      nama: 'Diploma Teknologi Maklumat',
      nossId: noss1.id,
    },
  });
  console.log('✓ Course created:', kursus1.kod);

  const kursus2 = await prisma.kursus.upsert({
    where: { kod: 'KURS-SIJ-002' },
    update: {},
    create: {
      kod: 'KURS-SIJ-002',
      nama: 'Sijil Sains Asas',
      nossId: noss2.id,
    },
  });
  console.log('✓ Course created:', kursus2.kod);

  // ============================================================================
  // PENSIJILAN (Certification)
  // ============================================================================
  console.log('🎓 Creating pensijilan data...');

  const pensijilan1 = await prisma.pensijilan.upsert({
    where: {
      jenis_krediBawah_krediBatas: {
        jenis: 'DIPLOMA',
        krediBawah: 60,
        krediBatas: 79,
      },
    },
    update: {},
    create: {
      jenis: 'DIPLOMA',
      krediBawah: 60,
      krediBatas: 79,
      deskripsi: 'Diploma - 60-79 Credits',
    },
  });
  console.log('✓ Pensijilan created');

  const pensijilan2 = await prisma.pensijilan.upsert({
    where: {
      jenis_krediBawah_krediBatas: {
        jenis: 'SIJIL',
        krediBawah: 30,
        krediBatas: 59,
      },
    },
    update: {},
    create: {
      jenis: 'SIJIL',
      krediBawah: 30,
      krediBatas: 59,
      deskripsi: 'Sijil - 30-59 Credits',
    },
  });
  console.log('✓ Pensijilan created');

  // ============================================================================
  // KREDIT (Credit)
  // ============================================================================
  console.log('💰 Creating kredit data...');

  // NOTE: Question counts and exam duration are calculated DYNAMICALLY
  // based on BOTH Kredit AND Pensijilan (Sijil/Diploma).
  // See JsuCalculatorService for calculation logic:
  //
  // SIJIL:
  //   ≤3 Kredit: 20 Objektif, 30 min
  //   4 Kredit:  30 Objektif, 45 min
  //
  // DIPLOMA:
  //   ≤3 Kredit: 40 Objektif + 1 Subjektif = 41 total, 90 min
  //   4 Kredit:  40 Objektif + 1 Subjektif + 1 Esei = 42 total, 120 min

  const kredit2 = await prisma.kredit.upsert({
    where: { jumlahKredit: 2 },
    update: {},
    create: {
      jumlahKredit: 2,
    },
  });
  console.log('✓ Kredit 2 created');

  const kredit3 = await prisma.kredit.upsert({
    where: { jumlahKredit: 3 },
    update: {},
    create: {
      jumlahKredit: 3,
    },
  });
  console.log('✓ Kredit 3 created');

  const kredit4 = await prisma.kredit.upsert({
    where: { jumlahKredit: 4 },
    update: {},
    create: {
      jumlahKredit: 4,
    },
  });
  console.log('✓ Kredit 4 created');

  // ============================================================================
  // MODULES (MODUL)
  // ============================================================================
  console.log('📕 Creating modules...');

  const modul1 = await prisma.modul.upsert({
    where: { kod: 'MOD-IT-101' },
    update: {},
    create: {
      kod: 'MOD-IT-101',
      nama: 'Asas Pemrograman',
      learningOutcome: 'Students will understand fundamental programming concepts',
      kursusId: kursus1.id,
      pensijilianId: pensijilan1.id,
      kreditId: kredit3.id,
    },
  });
  console.log('✓ Module created:', modul1.kod);

  const modul2 = await prisma.modul.upsert({
    where: { kod: 'MOD-IT-102' },
    update: {},
    create: {
      kod: 'MOD-IT-102',
      nama: 'Pangkalan Data',
      learningOutcome: 'Students will master database design and SQL',
      kursusId: kursus1.id,
      pensijilianId: pensijilan1.id,
      kreditId: kredit4.id,
    },
  });
  console.log('✓ Module created:', modul2.kod);

  const modul3 = await prisma.modul.upsert({
    where: { kod: 'MOD-SCI-101' },
    update: {},
    create: {
      kod: 'MOD-SCI-101',
      nama: 'Biologi Asas',
      learningOutcome: 'Students will understand basic biology concepts',
      kursusId: kursus2.id,
      pensijilianId: pensijilan2.id,
      kreditId: kredit2.id,
    },
  });
  console.log('✓ Module created:', modul3.kod);

  // ============================================================================
  // TOPICS (TOPIK)
  // ============================================================================
  console.log('📌 Creating topics...');

  const topik1 = await prisma.topik.upsert({
    where: {
      modulId_nama: {
        modulId: modul1.id,
        nama: 'Variables & Data Types',
      },
    },
    update: {},
    create: {
      nama: 'Variables & Data Types',
      modulId: modul1.id,
      jenisSoalan: 'OBJEKTIF',
      bilSoalan: 8,
      pemberat: 20,
      deskripsi: 'Understanding variables and data types in programming',
    },
  });
  console.log('✓ Topic created');

  const topik2 = await prisma.topik.upsert({
    where: {
      modulId_nama: {
        modulId: modul1.id,
        nama: 'Control Structures',
      },
    },
    update: {},
    create: {
      nama: 'Control Structures',
      modulId: modul1.id,
      jenisSoalan: 'OBJEKTIF',
      bilSoalan: 12,
      pemberat: 30,
      deskripsi: 'If statements, loops, and decision making',
    },
  });
  if (topik2) console.log('✓ Topic created');

  // ============================================================================
  // ITEM BANK (Soalan)
  // ============================================================================
  console.log('📝 Creating exam items...');

  const item1 = await prisma.itemBank.upsert({
    where: { id: 'item-1' },
    update: {},
    create: {
      id: 'item-1',
      pertanyaan: 'Apakah tujuan utama pemrograman berorientasikan objek?',
      jenis: 'OBJEKTIF',
      tingkatKesulitan: 'RENDAH',
      skillCategory: 'FAKTA_TEORI',
      modulId: modul1.id,
      topikId: topik1.id,
      pilihanJawaban: JSON.stringify([
        { a: 'Untuk mengorganisir kode dalam modul' },
        { b: 'Untuk membuat kode lebih modular dan mudah dikelola' },
        { c: 'Untuk meningkatkan kecepatan program' },
        { d: 'Untuk mengurangi memori yang digunakan' },
      ]),
      status: 'APPROVED',
    },
  });
  console.log('✓ Item 1 created');

  const item2 = await prisma.itemBank.upsert({
    where: { id: 'item-2' },
    update: {},
    create: {
      id: 'item-2',
      pertanyaan: 'Jelaskan konsep inheritance dalam pemrograman.',
      jawaban: 'Inheritance adalah mekanisme di mana kelas anak mewarisi properti dan metode dari kelas induk.',
      jenis: 'SUBJEKTIF',
      tingkatKesulitan: 'SEDERHANA',
      skillCategory: 'PROSEDUR',
      modulId: modul1.id,
      topikId: topik1.id,
      status: 'APPROVED',
    },
  });
  console.log('✓ Item 2 created');

  const item3 = await prisma.itemBank.upsert({
    where: { id: 'item-3' },
    update: {},
    create: {
      id: 'item-3',
      pertanyaan: 'Tuliskan query SQL untuk mencari semua pelanggan dengan order descending.',
      jawaban: 'SELECT * FROM customers ORDER BY id DESC;',
      jenis: 'SUBJEKTIF',
      tingkatKesulitan: 'RENDAH',
      skillCategory: 'PROSEDUR',
      modulId: modul2.id,
      status: 'APPROVED',
    },
  });
  if (item3) console.log('✓ Item 3 created');

  // ============================================================================
  // JSU SET
  // ============================================================================
  console.log('🎯 Creating JSU set...');

  const jsuSet1 = await prisma.jsuSet.upsert({
    where: {
      modulId_tipe: {
        modulId: modul1.id,
        tipe: 'STANDARD',
      },
    },
    update: {},
    create: {
      nama: 'JSU Standard - Asas Pemrograman',
      kursusId: kursus1.id,
      modulId: modul1.id,
      tipe: 'STANDARD',
      status: 'APPROVED',
      metadata: JSON.stringify({
        skillCategories: ['FAKTA_TEORI', 'PROSEDUR'],
        difficultyDistribution: {
          RENDAH: 40,
          SEDERHANA: 40,
          TINGGI: 20,
        },
      }),
    },
  });
  console.log('✓ JSU Set created');

  // ============================================================================
  // EXAM SET
  // ============================================================================
  console.log('📋 Creating exam set...');

  const examSet1 = await prisma.examSet.upsert({
    where: { id: 'examset-1' },
    update: {},
    create: {
      id: 'examset-1',
      nama: 'Peperiksaan Akhir IT-101 2024',
      modulId: modul1.id,
      jsuSetId: jsuSet1.id,
      status: 'GENERATED',
      totalSoalan: 2,
      metadata: JSON.stringify({
        generatedAt: new Date(),
        version: 1,
      }),
    },
  });
  console.log('✓ Exam Set created');

  // ============================================================================
  // SET ITEMS (Items in Exam Set)
  // ============================================================================
  console.log('🔗 Linking items to exam set...');

  await prisma.setItem.upsert({
    where: { id: 'setitem-1' },
    update: {},
    create: {
      id: 'setitem-1',
      setId: examSet1.id,
      itemId: item1.id,
      nomorUrut: 1,
    },
  });
  console.log('✓ Item linked to set');

  await prisma.setItem.upsert({
    where: { id: 'setitem-2' },
    update: {},
    create: {
      id: 'setitem-2',
      setId: examSet1.id,
      itemId: item2.id,
      nomorUrut: 2,
    },
  });
  console.log('✓ Item linked to set');

  // ============================================================================
  // MODUL ASSIGNMENT
  // ============================================================================
  console.log('👨‍🏫 Creating modul assignments...');

  await prisma.modulAssignment.upsert({
    where: {
      modulId_userId: {
        modulId: modul1.id,
        userId: jsuBuilder.id,
      },
    },
    update: {},
    create: {
      modulId: modul1.id,
      userId: jsuBuilder.id,
    },
  });
  console.log('✓ Modul Assignment created');

  await prisma.modulAssignment.upsert({
    where: {
      modulId_userId: {
        modulId: modul2.id,
        userId: itemCreator.id,
      },
    },
    update: {},
    create: {
      modulId: modul2.id,
      userId: itemCreator.id,
    },
  });
  console.log('✓ Modul Assignment created');

  console.log('');
  console.log('✅ Seeding completed successfully!');
  console.log('');
  console.log('═══════════════════════════════════════════════════════');
  console.log('=== TEST LOGIN CREDENTIALS ===');
  console.log('═══════════════════════════════════════════════════════');
  console.log('');
  console.log('📧 Super Admin Account (Full Access):');
  console.log('   Email: superadmin@soalan.my');
  console.log('   Password: super123');
  console.log('');
  console.log('📧 Admin Account:');
  console.log('   Email: admin@soalan.my');
  console.log('   Password: admin123');
  console.log('');
  console.log('📧 JSU Developer:');
  console.log('   Email: jsu@soalan.my');
  console.log('   Password: jsu123');
  console.log('');
  console.log('📧 Item Creator:');
  console.log('   Email: item@soalan.my');
  console.log('   Password: item123');
  console.log('');
  console.log('📧 Validator:');
  console.log('   Email: validator@soalan.my');
  console.log('   Password: validator123');
  console.log('');
  console.log('📧 Set Builder:');
  console.log('   Email: setbuilder@soalan.my');
  console.log('   Password: set123');
  console.log('');
  console.log('═══════════════════════════════════════════════════════');
  console.log('🎯 Test Data Created:');
  console.log('═══════════════════════════════════════════════════════');
  console.log('✓ 2 NOSS (National Occupation Standards)');
  console.log('✓ 2 Courses (Diploma IT, Sijil Sains)');
  console.log('✓ 3 Modules with Credits & Certification');
  console.log('✓ 2 Topics');
  console.log('✓ 3 Exam Items (MCQ, Subjective)');
  console.log('✓ 1 JSU Set');
  console.log('✓ 1 Exam Set with 2 items');
  console.log('✓ 2 Modul Assignments');
  console.log('');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e);
    await prisma.$disconnect();
  });
