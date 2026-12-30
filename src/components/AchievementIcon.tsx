/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  BadgeCheck,
  Camera,
  Cat,
  Clock,
  Compass,
  Cookie,
  Crown,
  CupSoda,
  Droplets,
  Eye,
  EyeOff,
  Feather,
  Flame,
  Footprints,
  Ghost,
  Hammer,
  HeartPulse,
  HelpCircle,
  KeyRound,
  Medal,
  Moon,
  ScrollText,
  Search,
  Shield,
  Sliders,
  Sparkles,
  Sprout,
  Skull,
  Star,
  Target,
  Trash2,
  Wrench,
} from 'lucide-react';
import { AchievementIconKey } from '../game/types';

interface AchievementIconProps {
  icon: AchievementIconKey;
  className?: string;
}

export const AchievementIcon: React.FC<AchievementIconProps> = ({ icon, className = 'w-5 h-5' }) => {
  switch (icon) {
    case 'moon':
      return <Moon className={className} />;
    case 'heart_pulse':
      return <HeartPulse className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'sliders':
      return <Sliders className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'search':
      return <Search className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    case 'badge':
      return <BadgeCheck className={className} />;
    case 'camera':
      return <Camera className={className} />;
    case 'cat_spin':
      return <Cat className={className} />;
    case 'trash_bear':
      return <Trash2 className={className} />;
    case 'wall_eye':
      return <Eye className={className} />;
    case 'toilet':
      return <Droplets className={className} />;
    case 'mushroom':
      return <Sprout className={className} />;
    case 'nugget':
      return <Cookie className={className} />;
    case 'wing_cat':
      return <Feather className={className} />;
    case 'key':
      return <KeyRound className={className} />;
    case 'elephant':
      return <Footprints className={className} />;
    case 'target':
      return <Target className={className} />;
    case 'hammer':
      return <Hammer className={className} />;
    case 'medal':
      return <Medal className={className} />;
    case 'ghost':
      return <Ghost className={className} />;
    case 'shake':
      return <CupSoda className={className} />;
    case 'eye_off':
      return <EyeOff className={className} />;
    case 'note':
      return <ScrollText className={className} />;
    case 'nightmare_skull':
      return <Skull className={className} />;
    case 'nightmare_flame':
      return <Flame className={className} />;
    case 'nightmare_shield':
      return <Shield className={className} />;
    case 'collector_star':
      return <Star className={className} />;
    case 'secret_lock':
    default:
      return <HelpCircle className={className} />;
  }
};
