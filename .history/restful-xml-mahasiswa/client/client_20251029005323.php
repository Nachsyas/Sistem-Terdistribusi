<?php
error_reporting(1); // error ditampilkan
class Client
{ 	 private $host="localhost";
	private $dbname="serviceclient";
	private $conn;
	private $url;
	
	
	// koneksi ke database mysql di client
	private $driver="mysql";
	private $user="root";
	private $password="";
	private $port="3306";
	
	/*
	// koneksi ke database postgresql di client
	private $driver="pgsql";
	private $user="postgres";
	private $password="postgres";
	private $port="5432";
	*/

	// diload pertama kali
	public function __construct($url)
	{ 	 $this->url = $url;

		// koneksi database lokal client
		try
		{ 	 if ($this->driver == 'mysql')
			{ 	 $this->conn = new PDO("mysql:host=$this->host;port=$this->port;dbname=$this->dbname;charset=utf8",$this->user,$this->password); 
			} elseif ($this->driver == 'pgsql')
			{ 	 $this->conn = new PDO("pgsql:host=$this->host;port=$this->port;dbname=$this->dbname;user=$this->user;password=$this->password"); 	
			}
		} catch (PDOException $e)
		{ 	 echo "Koneksi gagal";
		}

		// menghapus variable dari memory
		unset($url);
	} 	 

	// function untuk menghapus selain huruf dan angka
	public function filter($data)
	{ 	 $data = preg_replace('/[^a-zA-Z0-9]/','',$data);
		return $data;
		unset($data);
	}

	public function tampil_semua_data()
	{ 	 $client = curl_init($this->url);
		curl_setopt($client,CURLOPT_RETURNTRANSFER,1);
		$response = curl_exec($client);
		curl_close($client);
		$data = simplexml_load_string($response); 		
		// mengembalikan data
		return $data;
		// menghapus variable dari memory
		unset($data,$client,$response);
	}
	
	public function tampil_data($nim)
	{ 	 $nim = $this->filter($nim);
		$client = curl_init($this->url."?aksi=tampil&nim=".$nim);
		curl_setopt($client,CURLOPT_RETURNTRANSFER,1);
		$response = curl_exec($client);
		curl_close($client);
		$data = simplexml_load_string($response); 	
		return $data; 
		unset($nim,$client,$response,$data); 		
	} 	 

	public function tambah_data($data)
	{ 	 
		// === DISESUAIKAN ===
		// Menambahkan no_hp, email, dan alamat ke XML payload
		// Menggunakan htmlspecialchars untuk keamanan data XML
		$data="<uinmalang>
				<mahasiswa>
					<nim>".$data['nim']."</nim>
					<nama>".htmlspecialchars($data['nama'])."</nama>
					<no_hp>".htmlspecialchars($data['no_hp'])."</no_hp>
					<email>".htmlspecialchars($data['email'])."</email>
					<alamat>".htmlspecialchars($data['alamat'])."</alamat>
					<aksi>".$data['aksi']."</aksi>
				</mahasiswa>
			   </uinmalang>";
		// === BATAS PENYESUAIAN ===
		
		$c = curl_init();
		curl_setopt($c,CURLOPT_URL,$this->url);
		curl_setopt($c,CURLOPT_RETURNTRANSFER,true);
		curl_setopt($c,CURLOPT_POST,true);
		curl_setopt($c,CURLOPT_POSTFIELDS,$data);
		$response = curl_exec($c);
		curl_close($c);
		unset($data,$c,$response);
	}

	public function ubah_data($data)
	{ 	 
		// === DISESUAIKAN ===
		// Menambahkan no_hp, email, dan alamat ke XML payload
		$data="<uinmalang>
				<mahasiswa>
					<nim>".$data['nim']."</nim>
					<nama>".htmlspecialchars($data['nama'])."</nama>
					<no_hp>".htmlspecialchars($data['no_hp'])."</no_hp>
					<email>".htmlspecialchars($data['email'])."</email>
					<alamat>".htmlspecialchars($data['alamat'])."</alamat>
					<aksi>".$data['aksi']."</aksi>
				</mahasiswa>
			   </uinmalang>";
		// === BATAS PENYESUAIAN ===
		
		$c = curl_init();
		curl_setopt($c,CURLOPT_URL,$this->url);
		curl_setopt($c,CURLOPT_RETURNTRANSFER,true);
		curl_setopt($c,CURLOPT_POST,true);
		curl_setopt($c,CURLOPT_POSTFIELDS,$data);
		$response = curl_exec($c);
		curl_close($c);
		unset($data,$c,$response);
	}
	
	public function hapus_data($nim)
	{ 	 $nim = $this->filter($nim);
		$data = "<uinmalang>
					<mahasiswa>
						<nim>".$nim."</nim>
						<aksi>hapus</aksi>
					</mahasiswa>
				   </uinmalang>";
		$c = curl_init();
		curl_setopt($c,CURLOPT_URL,$this->url);
		curl_setopt($c,CURLOPT_RETURNTRANSFER,true);
		curl_setopt($c,CURLOPT_POST,true);
		curl_setopt($c,CURLOPT_POSTFIELDS,$data);
		$response = curl_exec($c);
		curl_close($c);
		unset($nim,$data,$c,$response); 	
	}

	public function sinkronisasi()
	{ 	 // query ke lokal database client
		$query = $this->conn->prepare("delete from mahasiswa");
		$query->execute();
		// menghapus query dari memory
		$query->closeCursor();

		// mengambil data semua mahasiswa di server dan disimpan di $data
		$client = curl_init($this->url); 
		curl_setopt($client,CURLOPT_RETURNTRANSFER,1);
		$response = curl_exec($client);
		curl_close($client);
		$data = simplexml_load_string($response);

		// looping $data dan masukkan ke dalam database client 
		foreach ($data as $r) 	 
		{ 	 
			// === DISESUAIKAN ===
			// Query INSERT disesuaikan dengan 5 kolom
			$query = $this->conn->prepare("insert into mahasiswa (nim, nama, no_hp, email, alamat) values (?, ?, ?, ?, ?)"); 
			$query->execute(array($r->nim, $r->nama, $r->no_hp, $r->email, $r->alamat)); 	 
			// === BATAS PENYESUAIAN ===
			
			// menghapus query dari memory 
			$query->closeCursor(); 	
		}
		
		// menghapus variable dari memory 		
		unset($client,$response,$data,$r); 	
	}

	public function daftar_mhs_client()
	{ 	 
		// === DISESUAIKAN ===
		// Query SELECT disesuaikan untuk 5 kolom
		$query = $this->conn->prepare("select nim, nama, no_hp, email, alamat from mahasiswa order by nim");
		// === BATAS PENYESUAIAN ===
		
		$query->execute();
		
		// mengambil banyak record data dengan fetchAll()
		$data = $query->fetchAll(PDO::FETCH_ASSOC); 

		// mengembalikan data
		return $data; 
		
		// menghapus query dari memory 
		$query->closeCursor(); 
		// atau bisa menggunakan
		// $query = null;
		
		// menghapus variable dari memory
		unset($data); 	 
	}

	// function yang terakhir kali di-load saat class dipanggil
	public function __destruct()
	{ 	 // hapus variable dari memory
		unset($this->options,$this->api); 	 
	}
}

$url = 'http://192.168.56.2/restful-xml-mahasiswa/server/server.php';
// buat objek baru dari class Client
$abc = new Client($url);
?>