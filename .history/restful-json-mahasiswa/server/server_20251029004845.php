<?php
error_reporting(1);
include "database.php";
$abc = new Database();

if (isset($_SERVER['HTTP_ORIGIN'])) {
	header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
	header('Access-Control-Allow-Credentials: true');
	header('Access-Control-Max-Age: 86400');    // cache for 1 day
}
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
	if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD']))
		header("Access-Control-Allow-Methods: GET, POST, OPTIONS"); 
	if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']))
		header("Access-Control-Allow-Headers: {$_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']}");
	exit(0);
}
$postdata = file_get_contents("php://input");

if ($_SERVER['REQUEST_METHOD'] == 'POST')
{ 	 $data = json_decode($postdata);
	
	// === DISESUAIKAN ===
	// Membaca semua data dari JSON
	 $nim = $data->nim;
	 $nama = $data->nama;
	 $no_hp = $data->no_hp;
	 $email = $data->email;
	 $alamat = $data->alamat;
	 $aksi = $data->aksi; 
	// === BATAS PENYESUAIAN ===

	 if ($aksi == 'tambah')
	 { 	 
		// === DISESUAIKAN ===
		// Mengirim semua data ke database
		 $data2=array('nim' => $nim, 
					   'nama' => $nama,
					   'no_hp' => $no_hp,
					   'email' => $email,
					   'alamat' => $alamat
					  ); 	
		// === BATAS PENYESUAIAN ===
		 $abc->tambah_data($data2);
	 } elseif ($aksi == 'ubah') 
	 { 	 
		// === DISESUAIKAN ===
		// Mengirim semua data ke database
		 $data2=array('nim' => $nim, 
					   'nama' => $nama,
					   'no_hp' => $no_hp,
					   'email' => $email,
					   'alamat' => $alamat
					  ); 	
		// === BATAS PENYESUAIAN ===
		 $abc->ubah_data($data2); 	 
	 } 
	 /* // === DISESUAIKAN ===
	 // Aksi hapus dipindah ke blok GET
	 elseif ($aksi == 'hapus') 
	 { 	 $abc->hapus_data($nim);
	 }
	 // === BATAS PENYESUAIAN ===
	 */
	 
	 // hapus variable dari memory
	 unset($postdata,$data,$data2,$nim,$nama,$no_hp,$email,$alamat,$aksi,$abc);
} 
elseif ($_SERVER['REQUEST_METHOD'] == 'GET') 
{ 	 
	// === DISESUAIKAN ===
	// Restrukturisasi blok GET untuk menangani hapus
	
	if ( isset($_GET['aksi']) AND $_GET['aksi']=='tampil' AND isset($_GET['nim']) )
	{ 	 $nim = $abc->filter($_GET['nim']); 	
		 $data=$abc->tampil_data($nim);
		 echo json_encode($data);
	
	} elseif ( isset($_GET['aksi']) AND $_GET['aksi']=='hapus' AND isset($_GET['nim']) )
	{
		 $nim = $abc->filter($_GET['nim']);
		 $abc->hapus_data($nim);
		 // Opsional: kirim status sukses
		 echo json_encode(array('status' => 'Data berhasil dihapus'));
	
	} else 	//menampilkan semua data (aksi default)
	{ 	 $data = $abc->tampil_semua_data();
		 echo json_encode($data); 	 
	}
	// === BATAS PENYESUAIAN ===

	 unset($postdata,$data,$nim,$abc); 	 	 
}
?>