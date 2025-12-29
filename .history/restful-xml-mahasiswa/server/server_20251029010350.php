<?php
error_reporting(1); // error ditampilkan
header('Content-Type: text/xml; charset=UTF-8');

include "database.php";
// buat objek baru dari class Database
$abc = new Database();

if ($_SERVER['REQUEST_METHOD'] == 'POST')
{ 	 $input = file_get_contents("php://input");
	$data = simplexml_load_string($input);
	$aksi = $data->mahasiswa->aksi;
	$nim = $data->mahasiswa->nim;
	$nama = $data->mahasiswa->nama;
	
	// === DISESUAIKAN ===
	// Menambahkan pembacaan kolom baru dari XML
	$no_hp = $data->mahasiswa->no_hp;
	$email = $data->mahasiswa->email;
	$alamat = $data->mahasiswa->alamat;
	// === BATAS PENYESUAIAN ===
	
	if ($aksi == 'tambah')
	{ 	 
		// === DISESUAIKAN ===
		// Menambahkan data baru ke array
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
		// Menambahkan data baru ke array
		$data2=array('nim' => $nim, 
					  'nama' => $nama,
					  'no_hp' => $no_hp,
					  'email' => $email,
					  'alamat' => $alamat
					 ); 	
		// === BATAS PENYESUAIAN ===
		$abc->ubah_data($data2); 	
	} elseif ($aksi == 'hapus') 
	{ 	 $abc->hapus_data($nim);
	} 	 
	// hapus variable dari memory
	// === DISESUAIKAN ===
	unset($input,$data,$data2,$nim,$nama,$no_hp,$email,$alamat,$aksi,$abc);
	// === BATAS PENYESUAIAN ===

} elseif ($_SERVER['REQUEST_METHOD'] == 'GET') 
{ 	 if ( ($_GET['aksi']=='tampil') and (isset($_GET['nim'])) )
	{ 	 $nim = $abc->filter($_GET['nim']); 	
		$data=$abc->tampil_data($nim);
		$xml = "<uinmalang>";
			$xml .= "<mahasiswa>"; 	
				
				// === DISESUAIKAN ===
				// Menambahkan data baru ke XML output
				// Menggunakan htmlspecialchars untuk mencegah XML error jika ada karakter '<' atau '&' di data
				$xml .= "<nim>".$data['nim']."</nim>"; 		
				$xml .= "<nama>".htmlspecialchars($data['nama'])."</nama>"; 		
				$xml .= "<no_hp>".htmlspecialchars($data['no_hp'])."</no_hp>"; 		
				$xml .= "<email>".htmlspecialchars($data['email'])."</email>"; 		
				$xml .= "<alamat>".htmlspecialchars($data['alamat'])."</alamat>"; 		
				// === BATAS PENYESUAIAN ===
			
			$xml.="</mahasiswa>";
		$xml.="</uinmalang>";
		echo $xml;

	} else 	//menampilkan semua data 
	{ 	 $data = $abc->tampil_semua_data();
		$xml = "<uinmalang>";
		foreach($data as $a)
		{ 	 $xml .= "<mahasiswa>"; 	
			foreach($a as $kolom => $value)
			{ 	 
				// Blok ini sudah dinamis, tidak perlu diubah
				// Menambahkan htmlspecialchars untuk keamanan data
				$xml .= "<$kolom>".htmlspecialchars($value)."</$kolom>"; 	
				// atau menggunakan
				// $xml .= "<$kolom><![CDATA[$value]]></$kolom>"; 				
			} 		
			$xml.="</mahasiswa>";
		}
		$xml.="</uinmalang>";
		echo $xml; 		
	}
	unset($nim,$data,$xml); 	
}
?>