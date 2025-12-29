/*
SQLyog Community Edition- MySQL GUI v8.05 
MySQL - 5.5.5-10.1.19-MariaDB : Database - serviceserver
*********************************************************************
*/

/*!40101 SET NAMES utf8 */;

/*!40101 SET SQL_MODE=''*/;

/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;

CREATE DATABASE /*!32312 IF NOT EXISTS*/`serviceserver` /*!40100 DEFAULT CHARACTER SET latin1 */;

USE `serviceserver`;

/*Table structure for table `mahasiswa` */

DROP TABLE IF EXISTS `mahasiswa`;

CREATE TABLE `mahasiswa` (
  `nim` char(8) NOT NULL,
  `nama` varchar(100) DEFAULT NULL,
  `no_hp` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `alamat` text DEFAULT NULL,
  PRIMARY KEY (`nim`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8;

/*Data for the table `mahasiswa` */

INSERT INTO `mahasiswa` (`nim`, `nama`, `no_hp`, `email`, `alamat`) VALUES
('13650123', 'Rahma Dita', '081234567890', 'rahma.dita@example.com', 'Jl. Veteran No. 10, Malang'),
('13650126', 'Santi Sanata', '081298765432', 'santi.sanata@mail.com', 'Jl. Soekarno Hatta No. 15, Malang'),
('13650125', 'Ahmad Ridho', '085789012345', 'ahmad.ridho@example.com', 'Jl. Kawi Atas No. 45, Malang'),
('14650009', 'Ana Safitri', '087812345678', 'ana.safitri@mail.com', 'Perumahan Griyashanta Blok M No. 2, Malang'),
('14650011', 'Ratna', '089955554321', 'ratna.aja@example.com', 'Jl. Cengger Ayam I No. 11, Malang'),
('15650123', 'Ahmad Syafi\'i', '082187654321', 'syafii.ahmad@mail.com', 'Jl. Sigura-gura Barat No. 3, Malang');

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
