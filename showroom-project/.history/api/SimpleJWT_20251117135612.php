<?php
// File: /api/SimpleJWT.php
// Versi ini 100% kompatibel dengan PHP 5.6

class SimpleJWT {

    /**
     * Encode data menjadi Token
     */
    public static function encode($payload, $key) {
        $header = array('typ' => 'JWT', 'alg' => 'HS256');
        
        $segments = array();
        $segments[] = self::urlsafeB64Encode(json_encode($header));
        $segments[] = self::urlsafeB64Encode(json_encode($payload));
        
        $signing_input = implode('.', $segments);
        
        $signature = self::sign($signing_input, $key);
        $segments[] = self::urlsafeB64Encode($signature);
        
        return implode('.', $segments);
    }

    /**
     * Decode Token menjadi Data
     */
    public static function decode($jwt, $key) {
        $tks = explode('.', $jwt);
        
        if (count($tks) != 3) {
            throw new Exception('Token format salah');
        }
        
        list($headb64, $bodyb64, $cryptob64) = $tks;
        
        $header = json_decode(self::urlsafeB64Decode($headb64));
        $payload = json_decode(self::urlsafeB64Decode($bodyb64));
        $sig = self::urlsafeB64Decode($cryptob64);
        
        if (!$header || !$payload) {
            throw new Exception('Encoding token rusak');
        }
        
        $signing_input = "$headb64.$bodyb64";
        if (!self::verify($signing_input, $sig, $key)) {
            throw new Exception('Signature verification failed');
        }
        
        // Cek Expired
        if (isset($payload->exp) && (time() > $payload->exp)) {
            throw new Exception('Token expired');
        }
        
        return $payload;
    }

    private static function sign($msg, $key) {
        return hash_hmac('SHA256', $msg, $key, true);
    }

    private static function verify($msg, $signature, $key) {
        $hash = self::sign($msg, $key);
        return self::hashEquals($hash, $signature);
    }

    private static function urlsafeB64Decode($input) {
        $remainder = strlen($input) % 4;
        if ($remainder) {
            $padlen = 4 - $remainder;
            $input .= str_repeat('=', $padlen);
        }
        return base64_decode(strtr($input, '-_', '+/'));
    }

    private static function urlsafeB64Encode($input) {
        return str_replace('=', '', strtr(base64_encode($input), '+/', '-_'));
    }
    
    // Polyfill untuk hash_equals di PHP lama (Penting untuk keamanan)
    private static function hashEquals($knownString, $userString) {
        if (function_exists('hash_equals')) {
            return hash_equals($knownString, $userString);
        }
        $ret = 0;
        if (strlen($knownString) !== strlen($userString)) {
            $userString = $knownString;
            $ret = 1;
        }
        $res = $knownString ^ $userString;
        for ($i = strlen($res) - 1; $i >= 0; --$i) {
            $ret |= ord($res[$i]);
        }
        return !$ret;
    }
}
?>