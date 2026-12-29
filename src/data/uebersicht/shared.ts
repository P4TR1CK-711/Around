import type { Transition } from '../../nav';
import peter from '../../assets/images/22c4ffd067.jpg';
import omaInge from '../../assets/images/1314240ea1.jpg';
import rolf from '../../assets/images/1ef0fb39cb.jpg';
import lena from '../../assets/images/0c54a484b7.jpg';
import sabine from '../../assets/images/0dd7c6db1c.jpg';
import bingoAbend from '../../assets/images/de21103b4f.jpg';
import walkingFussball from '../../assets/images/486531f329.jpg';
import wanderung from '../../assets/images/f71ecc31d0.jpg';
import logo from '../../assets/images/b17e162b9d.png';

export type Link = { to: string; t?: Transition };

export const photos = { peter, omaInge, rolf, lena, sabine, bingoAbend, walkingFussball, wanderung, logo };
