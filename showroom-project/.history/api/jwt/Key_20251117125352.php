<?php
namespace Firebase\JWT;

use InvalidArgumentException;
// use TypeError; // TypeError tidak ada di PHP 5.6, kita hapus atau ganti Exception biasa

class Key
{
    private $keyMaterial;
    private $algorithm;

    /**
     * @param string|resource $keyMaterial
     * @param string $algorithm
     */
    public function __construct($keyMaterial, $algorithm)
    {
        // Validasi sederhana untuk PHP 5.6
        if (
            !is_string($keyMaterial) && 
            !is_resource($keyMaterial) && 
            !is_array($keyMaterial) // Kadang key bisa berupa array config
        ) {
            // Kita ganti TypeError (PHP 7+) dengan Exception biasa agar tidak crash
            throw new InvalidArgumentException('Key material must be a string, resource, or array');
        }

        if (empty($keyMaterial)) {
            throw new InvalidArgumentException('Key material must not be empty');
        }

        if (empty($algorithm)) {
            throw new InvalidArgumentException('Algorithm must not be empty');
        }

        $this->keyMaterial = $keyMaterial;
        $this->algorithm = $algorithm;
    }

    /**
     * Return the algorithm valid for this key
     *
     * @return string
     */
    public function getAlgorithm()
    {
        return $this->algorithm;
    }

    /**
     * @return string|resource
     */
    public function getKeyMaterial()
    {
        return $this->keyMaterial;
    }
}
?>