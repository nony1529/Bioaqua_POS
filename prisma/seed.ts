// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create Users
  const adminPassword = await bcrypt.hash('admin123', 10)
  const cashierPassword = await bcrypt.hash('cashier123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@bioaqua.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@bioaqua.com',
      password: adminPassword,
      role: 'admin',
    },
  })

  await prisma.user.upsert({
    where: { email: 'kasir@bioaqua.com' },
    update: {},
    create: {
      name: 'Kasir',
      email: 'kasir@bioaqua.com',
      password: cashierPassword,
      role: 'cashier',
    },
  })

  // Create Categories
  const pinkCategory = await prisma.category.upsert({
    where: { name: 'Glowing Melody' },
    update: {},
    create: {
      name: 'Glowing Melody',
      color: '#ec4899',
    },
  })

  const greenCategory = await prisma.category.upsert({
    where: { name: 'Tea Tree Acne Barrier' },
    update: {},
    create: {
      name: 'Tea Tree Acne Barrier',
      color: '#10b981',
    },
  })

  // Create Products - Pink Series (Glowing Melody)
  const pinkProducts = [
    {
      name: 'Glowing Melody Purify Cleanser',
      description: 'Busa lembut yang halus membantu membersihkan kulit sekaligus merawat kulit tetap lembut, terasa nyaman & tidak terasa tertarik. Diperkaya dengan kandungan milk extract & niacinamide yang membantu melembapkan, menghaluskan, serta mencerahkan kulit.',
      price: 45000,
      stock: 50,
      image: '/images/cleanser_pink.jpeg',
      mainIngredients: 'NIACINAMIDE, MILK EXTRACT, GLYCERIN',
      howToUse: 'Setelah membasahi wajah, ambil produk secukupnya pada telapak tangan dan beri sedikit air, usap-usap hingga membentuk busa, aplikasikan pada wajah, pijat lembut dengan gerakan memutar, bilas dengan air sampai bersih.',
      weight: '80g',
      categoryId: pinkCategory.id,
    },
    {
      name: 'Glowing Melody Toner',
      description: 'Diperkaya dengan milk extract, niacinamide & sodium hyaluronate yang membantu melembapkan kulit secara mendalam tanpa membuatnya terasa kering. Membantu mencerahkan kulit kusam, merawat kulit tampak lebih segar & bercahaya.',
      price: 52000,
      stock: 45,
      image: '/images/toner_pink.jpeg',
      mainIngredients: 'NIACINAMIDE, SODIUM HYALURONATE, MILK EXTRACT',
      howToUse: 'Setelah membersihkan wajah, tuang produk secukupnya pada telapak tangan atau kapas, tepuk perlahan dan ratakan pada wajah dan leher, lalu pijat dengan lembut hingga produk meresap.',
      weight: '120ml',
      categoryId: pinkCategory.id,
    },
    {
      name: 'Glowing Melody Protect Day Cream SPF',
      description: 'Mengandung titanium dioxide yang membantu melindungi kulit dari paparan sinar matahari. Diperkaya dengan milk extract & niacinamide yang melembapkan & menghaluskan kulit, mencerahkan kulit kusam, merawat kulit tampak lebih segar & bercahaya.',
      price: 58000,
      stock: 40,
      image: '/images/sunscreen__pink.jpeg',
      mainIngredients: 'NIACINAMIDE, TITANIUM DIOXIDE, MILK EXTRACT',
      howToUse: 'Ambil tabir surya secukupnya dan oleskan pada wajah dan leher dari dalam ke luar secara merata. Juga dapat menggunakan spons kecantikan untuk meratakan produk.',
      weight: '50g',
      categoryId: pinkCategory.id,
    },
    {
      name: 'Glowing Melody Precious Night Cream',
      description: 'Diperkaya dengan kandungan niacinamide & milk extract, membantu mencerahkan kulit secara merata, mengunci kelembapan di lapisan dalam kulit, menjaga kondisi kulit tetap sehat & terawat.',
      price: 62000,
      stock: 35,
      image: '/images/night_cream_pink.jpeg',
      mainIngredients: 'NIACINAMIDE, PROPYLENE GLYCOL, MILK EXTRACT',
      howToUse: 'Setelah membersihkan wajah dan menggunakan toner, ambil produk secukupnya dan oleskan pada wajah, pijat dengan lembut hingga meresap sempurna.',
      weight: '50g',
      categoryId: pinkCategory.id,
    },
  ]

  // Create Products - Green Series (Tea Tree)
  const greenProducts = [
    {
      name: 'Tea Tree Acne Barrier Daily Cleanser',
      description: 'Produk ini memiliki pH dengan keasaman yang cenderung lemah, rendah dan tidak mengiritasi kulit. Busa yang halus dapat membuat kulit lembut, nyaman dan tidak terasa tertarik saat membersihkan kulit. Kandungan tea tree dan oligopeptide yang efektif mengontrol minyak dan menenangkan kulit yang berjerawat.',
      price: 48000,
      stock: 50,
      image: '/images/cleanser_hijau.jpeg',
      mainIngredients: 'LOW pH, TEA TREE EXTRACT, OLIGOPEPTIDE-1',
      howToUse: 'Setelah membasahi wajah, ambil produk secukupnya pada telapak tangan dan beri sedikit air, usap-usap hingga membentuk busa, aplikasikan pada wajah, pijat lembut dengan gerakan memutar, bilas dengan air sampai bersih.',
      weight: '80g',
      categoryId: greenCategory.id,
    },
    {
      name: 'Tea Tree Acne Barrier Calm Toner',
      description: 'Mengandung tea tree, oligopeptide dan bahan lainnya, yang mampu mengontrol minyak dan menenangkan kulit berjerawat, sekaligus juga mencukupi kebutuhan kelembapan dalam kulit. Menjadikan kulit terasa lebih lembap, halus, segar dan tidak berminyak.',
      price: 55000,
      stock: 45,
      image: '/images/toner_hijau.jpeg',
      mainIngredients: 'TEA TREE EXTRACT, OLIGOPEPTIDE-1, HAMAMELIS VIRGINIANA',
      howToUse: 'Setelah membersihkan wajah, tuang produk secukupnya pada telapak tangan atau kapas, tepuk perlahan dan ratakan pada wajah dan leher, lalu pijat dengan lembut hingga produk meresap.',
      weight: '120ml',
      categoryId: greenCategory.id,
    },
    {
      name: 'Tea Tree Acne Barrier Sun-Shield Sunscreen SPF35',
      description: 'Mengandung bahan tabir surya seperti zinc oxide dan titanium dioxide, yang efektif melindungi kulit dari paparan sinar UV serta mencegah kulit terbakar dan menggelap. Kandungan tea tree dan oligopeptide, mampu mengontrol minyak pada kulit, merawat kulit yang berjerawat serta memperbaiki lapisan pertahanan kulit.',
      price: 60000,
      stock: 40,
      image: '/images/sunscreen_hijau.jpeg',
      mainIngredients: 'TEA TREE EXTRACT, ZINC OXIDE, TITANIUM DIOXIDE',
      howToUse: 'Ambil tabir surya secukupnya dan oleskan pada wajah dan leher dari dalam ke luar secara merata. Juga dapat menggunakan spons kecantikan untuk meratakan produk.',
      weight: '50g',
      categoryId: greenCategory.id,
    },
    {
      name: 'Tea Tree Acne Barrier Good Night Gel',
      description: 'Mengandung tea tree, oligopeptide dan bahan lainnya, yang mampu mengontrol minyak dan merawat kulit berjerawat, melembapkan kulit, mengurangi minyak pada kulit yang berminyak, sekaligus juga mampu mencerahkan kulit, sehingga membuat kulit menjadi lembap dan bercahaya.',
      price: 65000,
      stock: 35,
      image: '/images/night_cream_hijau.jpeg',
      mainIngredients: 'TEA TREE EXTRACT, OLIGOPEPTIDE-1, HAMAMELIS VIRGINIANA',
      howToUse: 'Setelah membersihkan wajah dan menggunakan toner, ambil produk secukupnya dan oleskan pada wajah, pijat dengan lembut hingga meresap. Produk ini memiliki tekstur yang menyegarkan dan dapat digunakan pada malam hari atau saat berada di dalam ruangan.',
      weight: '50g',
      categoryId: greenCategory.id,
    },
  ]

  for (const product of [...pinkProducts, ...greenProducts]) {
    await prisma.product.upsert({
      where: { 
        // using name as unique identifier for seeding
        id: product.name.toLowerCase().replace(/\s+/g, '-'),
      },
      update: product,
      create: {
        id: product.name.toLowerCase().replace(/\s+/g, '-'),
        ...product,
      },
    })
  }

  console.log('✅ Database seeded successfully!')
  console.log('👤 Admin: admin@bioaqua.com / admin123')
  console.log('👤 Kasir: kasir@bioaqua.com / cashier123')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
