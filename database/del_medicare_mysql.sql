-- ============================================================
-- DEL-MediCare Database Export (MySQL / MariaDB Compatible)
-- Generated automatically for domain: del-medicare.my.id
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- Struktur dari tabel `migrations`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `migrations` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `migrations`
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_11_03_000001_add_medicare_fields_to_users_table', 1),
(5, '2026_11_03_000002_create_courses_tables', 1),
(6, '2026_11_03_000003_create_batches_table', 1),
(7, '2026_11_03_000004_create_pickup_requests_table', 1),
(8, '2026_11_03_000005_create_examinations_and_sick_letters_tables', 1),
(9, '2026_11_03_000006_create_user_notifications_table', 1),
(10, '2026_11_03_140708_create_personal_access_tokens_table', 1);

-- --------------------------------------------------------
-- Struktur dari tabel `users`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `role` varchar(255) NOT NULL DEFAULT 'mahasiswa',
  `identifier` varchar(255) DEFAULT NULL,
  `asrama` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  UNIQUE KEY `users_username_unique` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `users`
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `username`, `role`, `identifier`, `asrama`) VALUES
(1, 'Pak Hendra Putra', 'hendra.putra@del.ac.id', NULL, '$2y$12$Ucgk/dI2FAxPqBm2tzhmoeG90swU6EvqfT6mooEjWyYffidNCLbDS', NULL, '2026-11-03 15:14:54', '2026-11-03 15:14:54', 'hendra.putra', 'driver', 'DRV-002', NULL),
(2, 'dr. Maria Sihotang', 'maria.sihotang@del.ac.id', NULL, '$2y$12$sq2W4qzGyrfv3lMVDSLJv.t9qQMduoNnJwZ6VpI3FniCqdRi0lv/K', NULL, '2026-11-03 15:14:54', '2026-11-03 15:14:54', 'maria.sihotang', 'klinik', 'KLN-001', NULL),
(3, 'Bpk. Kristian Sihombing', 'kristian.sihombing@del.ac.id', NULL, '$2y$12$JVUihp8XxdbfhHoIxBanouBez8RhY8XqH6z2bt4Vgs/4OJJ8hQNGW', NULL, '2026-11-03 15:14:54', '2026-11-17 08:57:36', 'kristian.sihombing', 'keasramaan', 'KSR-003', NULL),
(4, 'Dr. Ir. Sudirman, M.T.', 'sudirman@del.ac.id', NULL, '$2y$12$R27OCTZWziTYCynWO/YKQeJ1JvoMCcLu5Vo6Kv4oLjaoSk8JrpfUW', NULL, '2026-11-03 15:14:55', '2026-11-03 15:14:55', 'sudirman', 'dosen', 'DSN-014', NULL),
(5, 'Danu Siregar', 'danu.siregar@students.del.ac.id', NULL, '$2y$12$7M1HsbwWit56fju61aqSyuzPblgUAiCA8XKw3Sdkd8eu74Jt0HnyC', NULL, '2026-11-03 15:14:55', '2026-11-03 15:14:55', 'danu.siregar', 'mahasiswa', '118140089', 'Asrama Putra Blok B'),
(6, 'Reza Pratama', 'reza.pratama@students.del.ac.id', NULL, '$2y$12$BuuS.VoiaJSWDJr.Dwrp5.fND9uSTBxfNWMd0jQkAjRQpLikPbxBi', NULL, '2026-11-03 15:14:55', '2026-11-03 15:14:55', 'reza.pratama', 'mahasiswa', '118140012', 'Asrama Putra Blok A'),
(7, 'Sarah Hutabarat', 'sarah.hutabarat@students.del.ac.id', NULL, '$2y$12$n3filCLTN17z2av1iZHwo.dnRsYVgcna1BpCckv5CgOYGpXyUDOVe', NULL, '2026-11-03 15:14:56', '2026-11-03 15:14:56', 'sarah.hutabarat', 'mahasiswa', '118140023', 'Asrama Putri Blok C'),
(8, 'Budi Santoso', 'budi.santoso@students.del.ac.id', NULL, '$2y$12$agtze1.C5Sefiotr6ITJsunT4CUnFZdr7Pst3AbmrgpZZucPdtfFG', NULL, '2026-11-03 15:14:56', '2026-11-03 15:14:56', 'budi.santoso', 'mahasiswa', '118140045', 'Asrama Putra Blok B'),
(9, 'Lita Manullang', 'lita.manullang@students.del.ac.id', NULL, '$2y$12$AqumSW/lbmmCx7bb4/MWZ.T1vD01giv11NSxVgOWzQtkcnOWA1ZhK', NULL, '2026-11-03 15:14:57', '2026-11-03 15:14:57', 'lita.manullang', 'mahasiswa', '118140067', 'Asrama Putri Blok B'),
(10, 'Yuni Aritonang', 'yuni.aritonang@students.del.ac.id', NULL, '$2y$12$083l/.Cm5Jh72uT96Z3VZeZqDWSnFaVat8t3VMdbcxJ1L0I2xZXLG', NULL, '2026-11-03 15:14:57', '2026-11-03 15:14:57', 'yuni.aritonang', 'mahasiswa', '118140091', 'Asrama Putri Blok A'),
(11, 'Ferry Simanjuntak', 'ferry.simanjuntak@students.del.ac.id', NULL, '$2y$12$RoWNaVt63BbWGCX2PGc81eTxpk9ajUhyNXurylmm2JZKNPuFxfu6e', NULL, '2026-11-03 15:14:57', '2026-11-03 15:14:57', 'ferry.simanjuntak', 'mahasiswa', '118140102', 'Asrama Putra Blok A'),
(12, 'Petra', 'petra@students.del.ac.id', NULL, '$2y$12$SV3Mhp8XxVxqs6yx6T0qNuBC1ZAjxih9IkBFn0QhiQtp7uHAbb/8u', NULL, '2026-11-03 15:15:17', '2026-11-03 15:27:11', 'Petra', 'mahasiswa', '118140993', 'Asrama Putra Blok A'),
(13, 'Pak David', 'david@del.ac.id', NULL, '$2y$12$a6epNpDNjuYgV1cQz2yK6Oz/9rJN12.urboTGHvvv7/s.U0EtEuMW', NULL, '2026-11-03 15:22:52', '2026-11-03 15:22:52', 'david', 'driver', 'DRV-387', NULL),
(14, 'dr. Ututttt', 'ututttt@del.ac.id', NULL, '$2y$12$MxiHzs3v6DXO90zd3dU.V.NL8mm6FRKWvSk67yNnsFQrKsssqLBga', NULL, '2026-11-03 15:25:43', '2026-11-03 15:25:43', 'ututttt', 'klinik', 'KLN-408', NULL),
(15, 'Bpk. Yacobbb', 'yacobbb@del.ac.id', NULL, '$2y$12$gYwR/Yfmb/ZRQSu4juWNZeJL3.e3XzzG3jqxYw34k7J3gbLxV0xYO', NULL, '2026-11-03 15:26:15', '2026-11-03 15:26:15', 'yacobbb', 'keasramaan', 'KSR-690', NULL),
(16, 'Pak Tetengg', 'tetengg@del.ac.id', NULL, '$2y$12$OkMH2gmVMff.OhIEOkjeyOER96IHlq1Pbmufydtw18TScKvkd0vhW', NULL, '2026-11-03 15:26:32', '2026-11-03 15:26:32', 'tetengg', 'driver', 'DRV-304', NULL),
(17, 'Pak Okeeee', 'okeeee@del.ac.id', NULL, '$2y$12$lHCLDjpFFq0YH9CxX8SQiuCvx/eWR4Kr.NHQPLher0Y.Bjfo6/fuu', NULL, '2026-11-03 15:28:15', '2026-11-03 15:28:15', 'okeeee', 'driver', 'DRV-393', NULL);

-- --------------------------------------------------------
-- Struktur dari tabel `password_reset_tokens`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur dari tabel `sessions`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `sessions`
INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('LKIb2Cpaem3Oqb4wU6j7gNAc3P2QxriCYDYdM0Dj', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.144.1 Chrome/150.0.7871.250 Electron/43.8.3 Safari/537.36', 'eyJfdG9rZW4iOiJDc2U3OG9EbTBvZW5Ja2UzV2t2c2cwZ2dqRUJHbUo2V1pOOHdsMHJUIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1793695711),
('ZacUVznCcWEOSbcS6ZaLPaC84DbMb3n3pRzFJH7k', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJNRE81cDhFWk9qRmRoMVI5SFY3WlZuV0lmUEFrclFRbkQ3bnd5NlVaIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwXC9kcml2ZXJcL2Rhc2hib2FyZCIsInJvdXRlIjpudWxsfSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1793759006),
('IJXLeXasfvyBltCh6w5WfF7ugzo7BIazmRwm4RQg', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJDNVhObjNKSVF4VGhKQUl1eTM1ZGgySlNVUHNmT1l4aGgxU3VhZXhHIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1793778221),
('kQyiltpC9wsZmMC2F1pdXyqnQ3EBbV4avBwWQkUw', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJZN0g1d1VzaDRERzFiTFRqR2Y4SXc2ZnlnUHUzUUJVTTQ0TXBOdjRVIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1793872545),
('W8aPNfUWzulrMRqGohNmLyLJXLpcwsYmx95zE6Nq', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJlaTZqMWNiRnYzWGZJUlVIZ1JOS1ZJaUpEYjd4SEdrdGpkMThFUWRxIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794816983),
('rbOuNspdlpCdjmicHMSMEjvvqSknjMxnMN6CXh9b', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJ1cFE5bHRTekVaVnhIR0pGT0s3OFhLcHhQUVFSbk1yTFhhdzN0ZkZiIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794818831),
('Zt9A81iKERLIHXQjAnKaSVmTgrQIMut0LpUI9qrO', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiIwT2x4NHN0d1ZJTWJEbURBcVoxUzJ0dVdzSWtzeTFubXI0dTRWNHlJIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794819882),
('x298tmJyeiojeQvNxFmNImMYU0Ut0mLXVO4UpP9w', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.146.0 Chrome/150.0.7871.250 Electron/43.8.6 Safari/537.36', 'eyJfdG9rZW4iOiIwVFJpajBScG8yTm0zVlY0ejNIUkJYejBpSG1EbEpZbWtCaHRpVFFpIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794820811),
('I5g7A7Ro2Q8f8xNuFam1NbTnVcFxAOweef2rv9SI', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.146.0 Chrome/150.0.7871.250 Electron/43.8.6 Safari/537.36', 'eyJfdG9rZW4iOiJSVUU2UFdsYUZBY01palE0NnJqaXJSQ01QSFJmbDAzRlB1WDM5ZDVHIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794821109),
('QWjow7S8vQ1BMHFEpALpA3fAMQBA9nW5C19Q2THB', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJwV29Ddks3bUk3UkdDQVBiUXkzWXRkaFF4WlJ5RjVoYnA0MmpsUzdBIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794821209),
('hle8FuCuzwWuXI2nDwGxEd1298EV63TmgmOTord3', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.146.0 Chrome/150.0.7871.250 Electron/43.8.6 Safari/537.36', 'eyJfdG9rZW4iOiJNWWE0TnZZNWdlbkJhZmI2TGpoV2JIV0szRmlNbmVXZnM3MWVHaWNHIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794822453),
('Fppaw4LfBbF3J4UQWO4d46Yx9xbLcbzFQ4OTKaSi', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJwS2lEdzFUVjBSb2JpYWZDTVpjMmhlNUJQOEl0ejYwNUVHR1p6djBVIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794837762),
('Ca78SQcHq1BHjkWcw8XmiEvwYdpsTyqPgg6e2GLP', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJudjJnT3NiVlY0eXhyN09Mam5iNHYxZ2tpWndOQ0tRZDFsVkM1OERCIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794882609),
('cFtTCWhaUpybf7CnwrVRZ1YkxzZUxt0IBh6hUyz5', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.146.0 Chrome/150.0.7871.250 Electron/43.8.6 Safari/537.36', 'eyJfdG9rZW4iOiJsaUE2eHJLSkNjd0hNRG9rVTlTVFlwNzdNOFhvZGpiOGJHZ2w5MGo5IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794878587),
('guFAiIRAdeNj60ENjRATQpLTumY080SzEpjYy05h', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJad2lDY3pxeUtOZENXYjJ6WGRzSmM4NXVheGdZVDN1a29lTTRVcmZtIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794895018),
('vQ9XU6WVSolifNDLOnrfWLg8qinb1F26zWOeKQLK', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJJZ2twUjREdnB0OXVHTWVIdEZzR2hsbWtYOU9Ob1VIVXdBeFVNaWJOIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1794902968),
('30medxObMXStgbvBYLwkmBxbF7TVxTQDtD8tLLy0', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.146.0 Chrome/150.0.7871.250 Electron/43.8.6 Safari/537.36', 'eyJfdG9rZW4iOiI3d0dPVGhSWHlheWxCRGd6U2hQNkROMzRyS2F1N3o3SDJheHprYlROIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795398776);

-- --------------------------------------------------------
-- Struktur dari tabel `cache`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur dari tabel `cache_locks`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur dari tabel `jobs`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur dari tabel `job_batches`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur dari tabel `failed_jobs`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur dari tabel `courses`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `courses` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `kode` varchar(255) NOT NULL,
  `nama` varchar(255) NOT NULL,
  `dosen_id` bigint(20) UNSIGNED NOT NULL,
  `hari` int(11) NOT NULL,
  `jam_mulai` time NOT NULL,
  `jam_selesai` time NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `courses_dosen_id_foreign` (`dosen_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `courses`
INSERT INTO `courses` (`id`, `kode`, `nama`, `dosen_id`, `hari`, `jam_mulai`, `jam_selesai`, `created_at`, `updated_at`) VALUES
(1, 'IF-ALP', 'Algoritma & Pemrograman', 4, 1, '08:00', '10:00', '2026-11-03 15:14:57', '2026-11-03 15:14:57'),
(2, 'IF-ALP-P', 'Praktikum Algoritma & Pemrograman', 4, 2, '10:00', '12:00', '2026-11-03 15:14:57', '2026-11-03 15:14:57'),
(3, 'IF-BD', 'Basis Data', 4, 3, '08:00', '10:00', '2026-11-03 15:14:57', '2026-11-03 15:14:57'),
(4, 'IF-BD-P', 'Praktikum Basis Data', 4, 4, '10:00', '12:00', '2026-11-03 15:14:57', '2026-11-03 15:14:57'),
(5, 'IF-PBO', 'Pemrograman Berorientasi Objek', 4, 5, '13:00', '15:00', '2026-11-03 15:14:57', '2026-11-03 15:14:57');

-- --------------------------------------------------------
-- Struktur dari tabel `course_student`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `course_student` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `course_id` bigint(20) UNSIGNED NOT NULL,
  `student_id` bigint(20) UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  KEY `course_student_course_id_foreign` (`course_id`),
  KEY `course_student_student_id_foreign` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `course_student`
INSERT INTO `course_student` (`id`, `course_id`, `student_id`) VALUES
(1, 1, 5),
(2, 1, 6),
(3, 1, 7),
(4, 1, 8),
(5, 1, 9),
(6, 1, 10),
(7, 1, 11),
(8, 2, 5),
(9, 2, 6),
(10, 2, 7),
(11, 2, 8),
(12, 2, 9),
(13, 2, 10),
(14, 2, 11),
(15, 3, 5),
(16, 3, 6),
(17, 3, 7),
(18, 3, 8),
(19, 3, 9),
(20, 3, 10),
(21, 3, 11),
(22, 4, 5),
(23, 4, 6),
(24, 4, 7),
(25, 4, 8),
(26, 4, 9),
(27, 4, 10),
(28, 4, 11),
(29, 5, 5),
(30, 5, 6),
(31, 5, 7),
(32, 5, 8),
(33, 5, 9),
(34, 5, 10),
(35, 5, 11),
(36, 1, 12),
(37, 2, 12),
(38, 3, 12),
(39, 4, 12),
(40, 5, 12);

-- --------------------------------------------------------
-- Struktur dari tabel `batches`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `batches` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `status` varchar(255) NOT NULL DEFAULT 'OPEN',
  `driver_id` bigint(20) UNSIGNED DEFAULT NULL,
  `window_opens_at` timestamp NULL DEFAULT NULL,
  `window_closes_at` timestamp NULL DEFAULT NULL,
  `closed_at` timestamp NULL DEFAULT NULL,
  `accepted_at` timestamp NULL DEFAULT NULL,
  `estimasi_tiba` timestamp NULL DEFAULT NULL,
  `started_at` timestamp NULL DEFAULT NULL,
  `clinic_arrived_at` timestamp NULL DEFAULT NULL,
  `return_started_at` timestamp NULL DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `batches_driver_id_foreign` (`driver_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `batches`
INSERT INTO `batches` (`id`, `status`, `driver_id`, `window_opens_at`, `window_closes_at`, `closed_at`, `accepted_at`, `estimasi_tiba`, `started_at`, `clinic_arrived_at`, `return_started_at`, `completed_at`, `created_at`, `updated_at`) VALUES
(1, 'ON_TRIP', 13, '2026-11-03 15:15:17', '2026-11-03 15:30:17', NULL, '2026-11-03 15:24:30', '2026-11-03 15:39:30', '2026-11-03 15:24:32', NULL, NULL, NULL, '2026-11-03 15:15:17', '2026-11-03 15:24:32'),
(2, 'AT_CLINIC', 1, '2026-11-03 15:33:34', '2026-11-03 15:48:34', NULL, '2026-11-03 15:34:13', '2026-11-03 15:49:13', '2026-11-03 15:34:16', '2026-11-03 15:34:25', NULL, NULL, '2026-11-03 15:33:34', '2026-11-03 15:34:25'),
(3, 'COMPLETED', 1, '2026-11-17 08:47:00', '2026-11-17 09:02:00', NULL, '2026-11-17 08:47:42', '2026-11-17 09:02:42', '2026-11-17 08:47:43', '2026-11-17 08:47:49', '2026-11-17 08:58:53', '2026-11-17 08:58:54', '2026-11-17 08:47:00', '2026-11-17 08:58:54');

-- --------------------------------------------------------
-- Struktur dari tabel `pickup_requests`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pickup_requests` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_id` bigint(20) UNSIGNED NOT NULL,
  `batch_id` bigint(20) UNSIGNED DEFAULT NULL,
  `keluhan` text NOT NULL,
  `lokasi` varchar(255) NOT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'WAITING',
  `nomor_antrean` int(11) NOT NULL,
  `queue_date` date NOT NULL,
  `requested_at` timestamp NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pickup_requests_student_id_foreign` (`student_id`),
  KEY `pickup_requests_batch_id_foreign` (`batch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `pickup_requests`
INSERT INTO `pickup_requests` (`id`, `student_id`, `batch_id`, `keluhan`, `lokasi`, `status`, `nomor_antrean`, `queue_date`, `requested_at`, `created_at`, `updated_at`) VALUES
(1, 12, 1, 'Demam dan batuk pilek', 'Asrama Putra Blok A', 'DRIVER_ON_THE_WAY', 1, '2026-11-03 00:00:00', '2026-11-03 15:15:17', '2026-11-03 15:15:17', '2026-11-03 15:24:32'),
(2, 5, 2, 'Demam dan pilek', 'Asrama Putri Blok C', 'E_SICK_LETTER_ISSUED', 2, '2026-11-03 00:00:00', '2026-11-03 15:33:34', '2026-11-03 15:33:34', '2026-11-03 15:35:22'),
(3, 5, 3, 'Sakit keras', 'Gedung A Lantai 1', 'COMPLETED', 1, '2026-11-17 00:00:00', '2026-11-17 08:47:00', '2026-11-17 08:47:00', '2026-11-17 08:58:54');

-- --------------------------------------------------------
-- Struktur dari tabel `request_status_logs`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `request_status_logs` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `pickup_request_id` bigint(20) UNSIGNED NOT NULL,
  `from_status` varchar(255) DEFAULT NULL,
  `to_status` varchar(255) NOT NULL,
  `changed_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `request_status_logs_pickup_request_id_foreign` (`pickup_request_id`),
  KEY `request_status_logs_changed_by_foreign` (`changed_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `request_status_logs`
INSERT INTO `request_status_logs` (`id`, `pickup_request_id`, `from_status`, `to_status`, `changed_by`, `created_at`) VALUES
(1, 1, 'WAITING', 'BATCHED', NULL, '2026-11-03 15:24:30'),
(2, 1, 'BATCHED', 'DRIVER_ACCEPTED', 13, '2026-11-03 15:24:30'),
(3, 1, 'DRIVER_ACCEPTED', 'DRIVER_ON_THE_WAY', 13, '2026-11-03 15:24:32'),
(4, 2, NULL, 'WAITING', 5, '2026-11-03 15:33:34'),
(5, 2, 'WAITING', 'BATCHED', NULL, '2026-11-03 15:34:13'),
(6, 2, 'BATCHED', 'DRIVER_ACCEPTED', 1, '2026-11-03 15:34:13'),
(7, 2, 'DRIVER_ACCEPTED', 'DRIVER_ON_THE_WAY', 1, '2026-11-03 15:34:16'),
(8, 2, 'DRIVER_ON_THE_WAY', 'PICKED_UP', 1, '2026-11-03 15:34:20'),
(9, 2, 'PICKED_UP', 'AT_CLINIC', 1, '2026-11-03 15:34:25'),
(10, 2, 'AT_CLINIC', 'IN_EXAMINATION', 2, '2026-11-03 15:35:01'),
(11, 2, 'IN_EXAMINATION', 'SICK_CONFIRMED', 2, '2026-11-03 15:35:22'),
(12, 2, 'SICK_CONFIRMED', 'E_SICK_LETTER_ISSUED', 2, '2026-11-03 15:35:22'),
(13, 3, NULL, 'WAITING', 5, '2026-11-17 08:47:00'),
(14, 3, 'WAITING', 'BATCHED', NULL, '2026-11-17 08:47:42'),
(15, 3, 'BATCHED', 'DRIVER_ACCEPTED', 1, '2026-11-17 08:47:42'),
(16, 3, 'DRIVER_ACCEPTED', 'DRIVER_ON_THE_WAY', 1, '2026-11-17 08:47:43'),
(17, 3, 'DRIVER_ON_THE_WAY', 'PICKED_UP', 1, '2026-11-17 08:47:45'),
(18, 3, 'PICKED_UP', 'AT_CLINIC', 1, '2026-11-17 08:47:49'),
(19, 3, 'AT_CLINIC', 'IN_EXAMINATION', 2, '2026-11-17 08:48:52'),
(20, 3, 'IN_EXAMINATION', 'SICK_CONFIRMED', 2, '2026-11-17 08:56:44'),
(21, 3, 'SICK_CONFIRMED', 'E_SICK_LETTER_ISSUED', 2, '2026-11-17 08:56:44'),
(22, 3, 'E_SICK_LETTER_ISSUED', 'RETURN_PENDING', 1, '2026-11-17 08:58:53'),
(23, 3, 'RETURN_PENDING', 'RETURNED', 1, '2026-11-17 08:58:54'),
(24, 3, 'RETURNED', 'COMPLETED', 1, '2026-11-17 08:58:54');

-- --------------------------------------------------------
-- Struktur dari tabel `examinations`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `examinations` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `pickup_request_id` bigint(20) UNSIGNED NOT NULL,
  `doctor_id` bigint(20) UNSIGNED NOT NULL,
  `diagnosis` varchar(255) DEFAULT NULL,
  `catatan_medis` text DEFAULT NULL,
  `is_sick` tinyint(1) DEFAULT NULL,
  `started_at` timestamp NULL DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `examinations_pickup_request_id_foreign` (`pickup_request_id`),
  KEY `examinations_doctor_id_foreign` (`doctor_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `examinations`
INSERT INTO `examinations` (`id`, `pickup_request_id`, `doctor_id`, `diagnosis`, `catatan_medis`, `is_sick`, `started_at`, `completed_at`, `created_at`, `updated_at`) VALUES
(1, 2, 2, 'ISPA', 'ISTIRAHAT', 1, '2026-11-03 15:35:01', '2026-11-03 15:35:22', '2026-11-03 15:35:01', '2026-11-03 15:35:22'),
(2, 3, 2, 'G44.2 — Tension Headache / Cephalea (Pusing Migrain)', NULL, 1, '2026-11-17 08:48:52', '2026-11-17 08:56:44', '2026-11-17 08:48:52', '2026-11-17 08:56:44');

-- --------------------------------------------------------
-- Struktur dari tabel `sick_letters`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sick_letters` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `nomor` varchar(255) NOT NULL,
  `pickup_request_id` bigint(20) UNSIGNED NOT NULL,
  `examination_id` bigint(20) UNSIGNED NOT NULL,
  `student_id` bigint(20) UNSIGNED NOT NULL,
  `doctor_id` bigint(20) UNSIGNED NOT NULL,
  `keterangan` varchar(255) NOT NULL,
  `mulai_izin` date NOT NULL,
  `selesai_izin` date NOT NULL,
  `asrama` varchar(255) DEFAULT NULL,
  `issued_at` timestamp NOT NULL,
  `verified_at` timestamp NULL DEFAULT NULL,
  `verified_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sick_letters_nomor_unique` (`nomor`),
  KEY `sick_letters_pickup_request_id_foreign` (`pickup_request_id`),
  KEY `sick_letters_examination_id_foreign` (`examination_id`),
  KEY `sick_letters_student_id_foreign` (`student_id`),
  KEY `sick_letters_doctor_id_foreign` (`doctor_id`),
  KEY `sick_letters_verified_by_foreign` (`verified_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `sick_letters`
INSERT INTO `sick_letters` (`id`, `nomor`, `pickup_request_id`, `examination_id`, `student_id`, `doctor_id`, `keterangan`, `mulai_izin`, `selesai_izin`, `asrama`, `issued_at`, `verified_at`, `verified_by`, `created_at`, `updated_at`) VALUES
(1, 'SS-2026-0001', 2, 1, 5, 2, 'ISPA', '2026-11-03 00:00:00', '2026-11-04 00:00:00', 'Asrama Putra Blok B', '2026-11-03 15:35:22', '2026-11-03 15:47:08', 3, '2026-11-03 15:35:22', '2026-11-03 15:47:08'),
(2, 'SS-2026-0002', 3, 2, 5, 2, 'G44.2 — Tension Headache / Cephalea (Pusing Migrain)', '2026-11-17 00:00:00', '2026-11-18 00:00:00', 'Asrama Putra Blok B', '2026-11-17 08:56:44', NULL, NULL, '2026-11-17 08:56:44', '2026-11-17 08:56:44');

-- --------------------------------------------------------
-- Struktur dari tabel `user_notifications`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user_notifications` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `type` varchar(255) NOT NULL,
  `pesan` text NOT NULL,
  `data` longtext DEFAULT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_notifications_user_id_foreign` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `user_notifications`
INSERT INTO `user_notifications` (`id`, `user_id`, `type`, `pesan`, `data`, `read_at`, `created_at`, `updated_at`) VALUES
(1, 12, 'driver', 'Driver Pak David menerima BATCH #01 Anda.', '{"batch_id":1}', NULL, '2026-11-03 15:24:30', '2026-11-03 15:24:30'),
(2, 12, 'driver', 'Driver Pak David sedang dalam perjalanan menuju lokasi Anda', '{"batch_id":1}', NULL, '2026-11-03 15:24:32', '2026-11-03 15:24:32'),
(3, 5, 'request', 'Permintaan pemeriksaan R002 telah diterima oleh sistem', '{"pickup_request_id":2}', NULL, '2026-11-03 15:33:34', '2026-11-03 15:33:34'),
(4, 5, 'driver', 'Driver Pak Hendra Putra menerima BATCH #02 Anda.', '{"batch_id":2}', NULL, '2026-11-03 15:34:13', '2026-11-03 15:34:13'),
(5, 5, 'driver', 'Driver Pak Hendra Putra sedang dalam perjalanan menuju lokasi Anda', '{"batch_id":2}', NULL, '2026-11-03 15:34:16', '2026-11-03 15:34:16'),
(6, 5, 'driver', 'Anda telah dijemput dan sedang menuju klinik.', '{"pickup_request_id":2}', NULL, '2026-11-03 15:34:20', '2026-11-03 15:34:20'),
(7, 2, 'request', '1 mahasiswa dari BATCH #02 telah tiba di klinik.', '{"batch_id":2}', NULL, '2026-11-03 15:34:25', '2026-11-03 15:34:25'),
(8, 14, 'request', '1 mahasiswa dari BATCH #02 telah tiba di klinik.', '{"batch_id":2}', NULL, '2026-11-03 15:34:25', '2026-11-03 15:34:25'),
(9, 5, 'letter', 'e-Surat Sakit SS-2026-0001 telah diterbitkan untuk Danu Siregar', '{"sick_letter_id":1}', NULL, '2026-11-03 15:35:22', '2026-11-03 15:35:22'),
(10, 3, 'letter', 'e-Surat Sakit SS-2026-0001 diterbitkan untuk Danu Siregar (Asrama Putra Blok B). Izin: 03–04 Nov 2026.', '{"sick_letter_id":1}', NULL, '2026-11-03 15:35:22', '2026-11-03 15:35:22'),
(11, 15, 'letter', 'e-Surat Sakit SS-2026-0001 diterbitkan untuk Danu Siregar (Asrama Putra Blok B). Izin: 03–04 Nov 2026.', '{"sick_letter_id":1}', NULL, '2026-11-03 15:35:22', '2026-11-03 15:35:22'),
(12, 4, 'letter', 'Danu Siregar (118140089) tidak dapat mengikuti Praktikum Algoritma & Pemrograman, Basis Data. e-Surat Sakit SS-2026-0001 tersedia.', '{"sick_letter_id":1}', NULL, '2026-11-03 15:35:22', '2026-11-03 15:35:22'),
(13, 5, 'request', 'Permintaan pemeriksaan R003 telah diterima oleh sistem', '{"pickup_request_id":3}', NULL, '2026-11-17 08:47:00', '2026-11-17 08:47:00'),
(14, 5, 'driver', 'Driver Pak Hendra Putra menerima BATCH #03 Anda.', '{"batch_id":3}', NULL, '2026-11-17 08:47:42', '2026-11-17 08:47:42'),
(15, 5, 'driver', 'Driver Pak Hendra Putra sedang dalam perjalanan menuju lokasi Anda', '{"batch_id":3}', NULL, '2026-11-17 08:47:43', '2026-11-17 08:47:43'),
(16, 5, 'driver', 'Anda telah dijemput dan sedang menuju klinik.', '{"pickup_request_id":3}', NULL, '2026-11-17 08:47:45', '2026-11-17 08:47:45'),
(17, 2, 'request', '1 mahasiswa dari BATCH #03 telah tiba di klinik.', '{"batch_id":3}', NULL, '2026-11-17 08:47:49', '2026-11-17 08:47:49'),
(18, 14, 'request', '1 mahasiswa dari BATCH #03 telah tiba di klinik.', '{"batch_id":3}', NULL, '2026-11-17 08:47:49', '2026-11-17 08:47:49'),
(19, 5, 'letter', 'e-Surat Sakit SS-2026-0002 telah diterbitkan untuk Danu Siregar', '{"sick_letter_id":2}', NULL, '2026-11-17 08:56:44', '2026-11-17 08:56:44'),
(20, 3, 'letter', 'e-Surat Sakit SS-2026-0002 diterbitkan untuk Danu Siregar (Asrama Putra Blok B). Izin: 17–18 Nov 2026.', '{"sick_letter_id":2}', NULL, '2026-11-17 08:56:44', '2026-11-17 08:56:44'),
(21, 15, 'letter', 'e-Surat Sakit SS-2026-0002 diterbitkan untuk Danu Siregar (Asrama Putra Blok B). Izin: 17–18 Nov 2026.', '{"sick_letter_id":2}', NULL, '2026-11-17 08:56:44', '2026-11-17 08:56:44'),
(22, 4, 'letter', 'Danu Siregar (118140089) tidak dapat mengikuti Praktikum Algoritma & Pemrograman, Basis Data. e-Surat Sakit SS-2026-0002 tersedia.', '{"sick_letter_id":2}', NULL, '2026-11-17 08:56:44', '2026-11-17 08:56:44'),
(23, 5, 'driver', 'Pemeriksaan selesai. Anda akan diantar kembali ke kampus/asrama.', '{"pickup_request_id":3}', NULL, '2026-11-17 08:58:53', '2026-11-17 08:58:53');

-- --------------------------------------------------------
-- Struktur dari tabel `personal_access_tokens`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data untuk tabel `personal_access_tokens`
INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(27, 'App\\Models\\User', 5, 'medicare-mahasiswa', '54e5a976581594c4c12bef233a25169a4eb13333aaa7a5ddd25aeb46277668e9', '["mahasiswa"]', '2026-11-16 15:19:49', NULL, '2026-11-16 15:17:55', '2026-11-16 15:19:49'),
(31, 'App\\Models\\User', 1, 'medicare-driver', '7facb6c9c09101c812dd869acccf6df4d31d7db2db73d9ac6072468bf2cfb728', '["driver"]', '2026-11-16 15:47:45', NULL, '2026-11-16 15:47:39', '2026-11-16 15:47:45'),
(32, 'App\\Models\\User', 2, 'medicare-klinik', '3302e38e4b56721cf3df71c44f3e54d8a2fc110bc8604cda89a95c2d8a6f487e', '["klinik"]', '2026-11-16 15:47:56', NULL, '2026-11-16 15:47:50', '2026-11-16 15:47:56');

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;
