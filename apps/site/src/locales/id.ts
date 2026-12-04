import type { Copy } from './en';

// Indonesian copy. Same shape as en.ts.

const id: Copy = {
  meta: {
    skip: 'Langsung ke konten',
    switchTo: 'English',
    switchShort: 'EN',
    switchLabel: 'Read in English',
    homeLabel: 'Beranda ChordCraft',
    tagline: 'Lembar chord yang selalu rapi',
  },
  nav: {
    features: 'Fitur',
    how: 'Cara kerja',
    download: 'Unduh',
    faq: 'Tanya jawab',
    open: 'Buka menu',
    close: 'Tutup menu',
    contents: 'Daftar isi',
  },
  cta: {
    primary: 'Mulai tulis lagu',
    short: 'Buka aplikasi',
    proof: ['Gratis', 'Lagu tersimpan di perangkatmu', 'Web dan desktop'],
  },
  hero: {
    headline: ['[G]Lembar chord [C]yang rapi', '[Em]tanpa repot [D]atur spasi'],
    sub: 'Ketik chord dalam kurung tepat sebelum kata yang kamu nyanyikan. ChordCraft menaruhnya di atas lirik, menjaganya tetap pas di nada dasar apa pun, dan menunjukkan cara memainkannya.',
    key: 'Nada',
    capo: 'Capo',
    down: 'Turun setengah nada',
    up: 'Naik setengah nada',
  },
  mock: {
    label: 'Pratinjau editor ChordCraft.',
    title: 'Latihan Pagi',
    source: 'Sumber',
    sheet: 'Lembar',
    swap: 'Ganti dengan',
    play: 'Mainkan chord',
    song: [
      'Bait 1',
      '[G]Pagi ini ku petik [C]gitar',
      '[Em]Mencari chord yang [D]benar',
      '',
      'Reff',
      '[C]Ini hanya [G/B]contoh lagu',
      '[Am7]Chord dan lirik [D]jadi [G]satu',
    ],
  },
  problem: {
    title: 'Spasi bisa bergeser. Kurung tidak.',
    sub: 'Kebanyakan lembar chord menyusun chord dengan spasi. Cara itu hanya rapi di satu jenis huruf dan satu ukuran. Tempel ke chat atau buka di HP, chordnya langsung berpindah tempat.',
    beforeTitle: 'Chord disusun dengan spasi',
    beforeNote: 'geser dari katanya',
    afterTitle: 'Chord dalam kurung',
    afterSource: '[G]Pagi ini ku petik [C]gitar',
    afterNote: 'terikat ke suku katanya',
  },
  tagline: 'Tulis chord tepat di tempat kamu menyanyikannya. ChordCraft menjaganya tetap di sana, di nada dasar dan layar apa pun.',
  features: {
    title: 'Yang dikerjakannya untuk lagumu',
    sub: 'Alatnya ada di samping lagu, bukan tersembunyi di menu. Ini semuanya.',
    items: [
      {
        id: 'paste',
        title: 'Tempel lagu, chord tetap ikut',
        body: 'Salin lagu dari situs chord mana pun yang chordnya ditulis di atas lirik. ChordCraft mengubahnya jadi chord dalam kurung sekali tempel.',
      },
      {
        id: 'fix',
        title: 'Perbaiki chord salah sekali klik',
        body: 'Klik chord mana pun di lembar untuk melihat bentuknya dan menggantinya dengan variasi yang benar kamu mainkan.',
      },
      {
        id: 'transpose',
        title: 'Ganti nada dasar tanpa ketik ulang',
        body: 'Naikkan atau turunkan seluruh lagu setengah nada, atau pasang capo, dan semua chord ikut berubah.',
      },
      {
        id: 'shapes',
        title: 'Lihat dan dengar tiap bentuk chord',
        body: 'Setiap chord membuka diagram fretboard. Tekan putar untuk mendengarnya digenjreng atau dipetik satu per satu.',
      },
      {
        id: 'strum',
        title: 'Latihan dengan pola genjrengan',
        body: 'Putar lagu sesuai tempo kamu dengan pola seperti Pop, Ballad, atau Driving sambil tiap chord menyala.',
      },
    ],
    strumName: 'Pop',
    strumLabel: 'Pola Pop: bawah, jeda, bawah, atas, jeda, atas, bawah, atas',
    alsoTitle: 'Juga sudah ada',
    also: ['Saran ejaan nama bagian', 'Tab gitar yang bisa diputar', 'Tampilan cetak yang bersih', 'Ekspor ChordPro dan teks', 'Tema terang dan gelap'],
  },
  how: {
    title: 'Tiga langkah dari tempel sampai main',
    sub: 'Dari lagu yang ditempel sampai lembar yang siap dimainkan.',
    steps: [
      { title: 'Tempel atau ketik', body: 'Tempel lagu dari situs chord, atau ketik lirik dengan chord seperti [G] tepat sebelum katanya.' },
      { title: 'Perbaiki dan transpos', body: 'Klik chord untuk membetulkannya. Ganti nada dasar atau capo sampai pas dengan suaramu.' },
      { title: 'Mainkan, cetak, atau bagikan', body: 'Latihan dengan pemutar genjrengan, cetak lembar yang rapi, atau ekspor ke ChordPro untuk aplikasi lain.' },
    ],
  },
  download: {
    title: 'Pakai di browser atau di desktop',
    sub: 'Kedua versi punya fitur yang sama dan membuka file yang sama, jadi lagu bisa dipindah dengan bebas.',
    platforms: [
      { id: 'web', name: 'Browser', body: 'Chrome, Edge, Safari, atau Firefox. Tidak perlu instal.', action: 'Mulai tulis lagu' },
      { id: 'windows', name: 'Windows', body: 'Aplikasi desktop untuk Windows 10 dan 11. Bisa tanpa internet.', action: 'Unduh' },
      { id: 'mac', name: 'macOS', body: 'Aplikasi desktop untuk Mac. Bisa tanpa internet.', action: 'Unduh' },
    ],
    soon: 'Segera hadir',
    privacyTitle: 'Lagumu tidak pernah keluar dari perangkatmu.',
    privacyBody: 'Akunmu hanya menyimpan email. Lagu tidak pernah diunggah: lagu disimpan di komputer atau ponselmu, dan kamu bisa ekspor cadangan lengkap ke file .chordcraft kapan saja.',
  },
  faq: {
    title: 'Pertanyaan sebelum lagu pertamamu',
    sub: 'Pertanyaan yang biasa ditanyakan musisi sebelum menempel lagu pertamanya.',
    items: [
      { q: 'Apakah ChordCraft gratis?', a: 'Ya. Semua fitur bisa dipakai tanpa bayar. Kamu hanya perlu akun gratis.' },
      { q: 'Perlu bikin akun?', a: 'Ya, akun gratis. Daftar dengan email dan kata sandi saat pertama membuka aplikasinya. Akunmu hanya menyimpan email; lagumu tetap di perangkatmu.' },
      {
        q: 'Lagu saya disimpan di mana?',
        a: 'Di perangkatmu. Versi browser menyimpannya di penyimpanan browser, dan aplikasi desktop menyimpannya di komputermu. Tidak ada yang diunggah. Menghapus data browser juga menghapus lagunya, jadi sesekali ekspor cadangan .chordcraft.',
      },
      {
        q: 'Bisa tempel lagu dari situs chord?',
        a: 'Bisa. Salin lagu yang chordnya ada di baris sendiri di atas lirik, tempel, dan ChordCraft mengubahnya jadi chord dalam kurung. Cek lagi hasilnya dengan aslinya, karena beberapa situs menulis lagu dengan format yang tidak biasa.',
      },
      {
        q: 'File apa saja yang bisa dibuka dan disimpan?',
        a: 'File proyek ChordCraft (.chordcraft), file ChordPro (.cho, .chopro, .chordpro, .crd), dan teks biasa (.txt). Satu file proyek bisa berisi satu lagu atau seluruh koleksimu.',
      },
      { q: 'Bisa dipakai di HP?', a: 'Bisa, lewat browser di HP. Tampilannya menyesuaikan layar kecil dan daftar lagu pindah ke laci samping. Aplikasi desktop tersedia untuk Windows dan macOS.' },
      { q: 'Bisa dipakai tanpa internet?', a: 'Aplikasi desktop bisa dipakai tanpa internet setelah kamu login pertama kali. Versi browser butuh koneksi untuk membuka halamannya, dan lagu yang tersimpan tetap ada di perangkatmu.' },
      { q: 'Hanya untuk gitar?', a: 'Diagram chord dan suaranya untuk gitar dengan stem standar. Lembar chordnya sendiri bisa dipakai untuk alat musik apa pun, termasuk piano, ukulele, dan bass.' },
      { q: 'Mengerti nama bagian dalam bahasa Indonesia?', a: 'Ya. Reff, Bait, Pembuka, Jembatan, dan Penutup dikenali sebagai Chorus, Verse, Intro, Bridge, dan Outro.' },
      { q: 'Bisa mencetak lagu?', a: 'Bisa. Cetak menghasilkan lembar yang bersih dengan chord di atas lirik, tanpa tampilan editor di sekitarnya.' },
    ],
  },
  final: {
    title: 'Lembar chord berikutnya tinggal sekali tempel.',
    sub: 'Buka ChordCraft di browser dan tempel lagu yang sedang kamu pelajari.',
  },
  footer: {
    product: 'Produk',
    legal: 'Legal',
    privacy: 'Privasi',
    terms: 'Ketentuan',
    colophon: 'Diset dengan Geist.',
    credits: 'Bentuk chord dari chords-db (MIT).',
    rights: 'ChordCraft',
    language: 'Bahasa',
  },
  legal: {
    back: 'Kembali ke beranda',
    updated: 'Terakhir diperbarui 10 November 2026',
    privacy: {
      title: 'Privasi',
      intro: 'ChordCraft dibuat supaya lagumu tetap bersamamu.',
      sections: [
        { h: 'Lagumu', p: 'Lagu dan pengaturan disimpan di perangkatmu: di penyimpanan browser untuk versi web, atau di komputermu untuk aplikasi desktop. Semuanya tidak dikirim ke kami atau ke siapa pun.' },
        { h: 'Akunmu', p: 'Untuk memakai ChordCraft kamu membuat akun dengan email dan kata sandi. Kami menyimpan emailmu, bentuk acak (hash) dari kata sandimu yang tidak bisa diubah kembali menjadi kata sandi, kapan kamu mendaftar, kapan terakhir memakai aplikasi, dan apakah kamu memakai versi web atau desktop. Data ini hanya dipakai agar kamu bisa login dan untuk menghitung berapa orang yang memakai ChordCraft. Kami tidak pernah menjualnya atau membagikannya untuk iklan. Kamu bisa menghapus akunmu kapan saja dari Pengaturan di aplikasi, dan data ini ikut terhapus.' },
        { h: 'Situs ini', p: 'Server yang menyajikan ChordCraft bisa menyimpan log standar, seperti alamat IP, jenis browser, dan waktu permintaan, agar layanan tetap berjalan. Log ini tidak dipakai untuk mengenali kamu.' },
        { h: 'Email dan cek bot', p: 'Kami hanya mengirim email tentang akunmu: link untuk mengonfirmasi alamat email, dan link untuk mengatur ulang kata sandi saat kamu memintanya. Kami tidak pernah mengirim newsletter atau iklan. Saat kamu mendaftar atau meminta reset kata sandi, Cloudflare Turnstile memeriksa bahwa kamu manusia, bukan program otomatis. Pemeriksaan ini memakai sinyal dari browsermu hanya untuk keperluan itu, tanpa cookie pelacak.' },
        { h: 'Cookie', p: 'ChordCraft memakai satu cookie agar kamu tetap login di situs web. ChordCraft tidak memakai cookie pelacak atau iklan. Pilihan bahasamu diingat di penyimpanan browser.' },
        { h: 'Kontak', p: 'Pertanyaan soal privasi bisa dikirim ke {{email}}.' },
      ],
    },
    terms: {
      title: 'Ketentuan',
      intro: 'Dengan memakai ChordCraft, kamu setuju dengan ketentuan ini.',
      sections: [
        { h: 'Memakai ChordCraft', p: 'Kamu boleh memakai ChordCraft untuk keperluan pribadi, gereja, sekolah, atau band. Jangan memakainya untuk melanggar hukum atau merusak layanan.' },
        { h: 'Akunmu', p: 'Kamu perlu akun gratis untuk memakai ChordCraft. Jangan bagikan kata sandimu, karena siapa pun yang tahu bisa login sebagai kamu. Kami bisa menutup akun yang dipakai untuk merusak layanan.' },
        { h: 'Kontenmu', p: 'Lagu yang kamu tulis atau tempel adalah milikmu. Lirik dan chord karya orang lain tetap milik penciptanya, jadi hormati hak ciptanya saat membagikan atau mencetaknya.' },
        { h: 'Tanpa jaminan', p: 'ChordCraft disediakan apa adanya. Kami berusaha menjaganya tetap andal, tapi tidak bisa menjamin bebas dari kesalahan. Simpan cadangan untuk lagu yang penting bagimu.' },
        { h: 'Perubahan', p: 'Ketentuan ini bisa diperbarui. Tanggal di atas menunjukkan versi terbaru.' },
        { h: 'Kontak', p: 'Pertanyaan soal ketentuan ini bisa dikirim ke {{email}}.' },
      ],
    },
  },
  notFound: {
    title: 'Halaman ini tidak ada.',
    body: 'Tautannya mungkin sudah lama atau salah ketik. Kembali ke halaman pertama untuk menemukan yang kamu cari.',
    action: 'Kembali ke beranda',
  },
};

export default id;
