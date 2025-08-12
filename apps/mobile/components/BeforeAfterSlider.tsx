import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, PanGestureHandler, State, Image, Dimensions } from 'react-native';
import { PanGestureHandler as RNGHPanGestureHandler } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeWeight: number;
  afterWeight: number;
  onGifRequest?: () => void;
}

const { width: screenWidth } = Dimensions.get('window');

const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  beforeWeight,
  afterWeight,
  onGifRequest,
}) => {
  const [sliderPosition, setSliderPosition] = useState(screenWidth / 2);
  const [isDragging, setIsDragging] = useState(false);
  
  const weightChange = afterWeight - beforeWeight;
  const weightChangeText = weightChange >= 0 
    ? `+${weightChange.toFixed(1)} lb` 
    : `${weightChange.toFixed(1)} lb`;

  const onGestureEvent = (event: any) => {
    const { translationX } = event.nativeEvent;
    const newPosition = Math.max(0, Math.min(screenWidth, sliderPosition + translationX));
    setSliderPosition(newPosition);
  };

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.state === State.BEGAN) {
      setIsDragging(true);
    } else if (event.nativeEvent.state === State.END) {
      setIsDragging(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Weight Label */}
      <View style={styles.weightContainer}>
        <Text style={styles.weightText}>
          {beforeWeight} lb → {afterWeight} lb ({weightChangeText})
        </Text>
      </View>

      {/* Photo Comparison Container */}
      <View style={styles.photoContainer}>
        {/* Before Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: beforeImage }} style={styles.image} />
        </View>

        {/* After Image (overlay) */}
        <View style={[styles.afterImageContainer, { width: sliderPosition }]}>
          <Image source={{ uri: afterImage }} style={styles.afterImage} />
        </View>

        {/* Slider Handle */}
        <View style={[styles.sliderHandle, { left: sliderPosition - 15 }]}>
          <Ionicons name="chevron-back" size={20} color="#FFFFFF" />
          <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
        </View>

        {/* Drag Area */}
        <RNGHPanGestureHandler
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
        >
          <View style={styles.dragArea} />
        </RNGHPanGestureHandler>
      </View>

      {/* GIF Button */}
      <View style={styles.buttonContainer}>
        <View style={styles.gifButton} onTouchEnd={onGifRequest}>
          <Ionicons name="film" size={20} color="#FFFFFF" />
          <Text style={styles.gifButtonText}>Make Shareable GIF</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  weightContainer: {
    padding: 20,
    alignItems: 'center',
  },
  weightText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00D4AA',
    textAlign: 'center',
  },
  photoContainer: {
    flex: 1,
    position: 'relative',
    marginHorizontal: 20,
  },
  imageContainer: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  afterImageContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  afterImage: {
    width: screenWidth - 40,
    height: '100%',
    resizeMode: 'cover',
  },
  sliderHandle: {
    position: 'absolute',
    top: '50%',
    width: 30,
    height: 60,
    backgroundColor: '#00D4AA',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ translateY: -30 }],
    shadowColor: '#00D4AA',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
  },
  dragArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  buttonContainer: {
    padding: 20,
    alignItems: 'center',
  },
  gifButton: {
    flexDirection: 'row',
    backgroundColor: '#00D4AA',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 8,
  },
  gifButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default BeforeAfterSlider; 