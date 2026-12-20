import { useAudioPlayer } from "expo-audio";

export function useScannerSounds() {

  const successStampedPlayer = useAudioPlayer(
    require("@/assets/sounds/success_sound.mp3"),
  );

  const alreadyStampedPlayer = useAudioPlayer(
    require("@/assets/sounds/already_stamped_sound.mp3"),
  );

  const playAlreadyStamped = () => {
    alreadyStampedPlayer.seekTo(0);
    alreadyStampedPlayer.play();
  };
  
  const playSuccessStamped = () => {
    successStampedPlayer.seekTo(0);
    successStampedPlayer.play();
  };

  return {
    playAlreadyStamped,
    playSuccessStamped
  };
}