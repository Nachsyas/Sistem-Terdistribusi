<?php
namespace Firebase\JWT;

use InvalidArgumentException;

class Key
{
    /** @var string|resource */
    private $keyMaterial;
    /** @var string */
    private $algorithm;

    /**
     * @param string|resource $keyMaterial
     * @param string $algorithm
     */
    public function __construct($keyMaterial, $algorithm)
    {
        if (
            !is_string($keyMaterial) && 
            !is_resource($keyMaterial) && 
            !is_array($keyMaterial)
        ) {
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