<?php
include_once './jwt/JWT.php'; use \Firebase\JWT\JWT;
$JWT_KEY = "kunci_rahasia_showroom_2025";
$headers = getallheaders();
$token = isset($headers['Authorization']) ? str_replace('Bearer ', '', $headers['Authorization']) : null;

if (!$token) { http_response_code(401); echo json_encode(['success'=>false,'message'=>'Token Missing']); exit(); }
try { JWT::decode($token, $JWT_KEY, array('HS256')); }
catch (Exception $e) { http_response_code(401); echo json_encode(['success'=>false,'message'=>'Invalid Token']); exit(); }
?>