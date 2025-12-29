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
		$data = json_decode($response); 	 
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
		$data = json_decode($response); 	 
		return $data; 
		unset($nim,$client,$response,$data); 		
	} 	

	public function tambah_data($data)
	{ 	 
		// === DISESUAIKAN ===
		$data = '{ 	"nim":"'.$data['nim'].'",
					"nama":"'.$data['nama'].'",
					"no_hp":"'.$data['no_hp'].'",
					"email":"'.$data['email'].'",
					"alamat":"'.$data['alamat'].'",
					"aksi":"'.$data['aksi'].'"
				}';
		// === BATAS PENYESUAIAN ===
		
		$c = curl_init();
		curl_setopt($c,CURLOPT_URL,$this->url);