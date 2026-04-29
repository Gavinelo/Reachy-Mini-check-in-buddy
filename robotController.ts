/**
 * Reachy Mini Robot Controller
 * Handles connection and movement commands.
 */

export type Mood = 'happy' | 'neutral' | 'sad' | 'stressed';

export interface RobotState {
  connected: boolean;
  isSimulated: boolean;
  error?: string;
}

class RobotController {
  private reachy: any = null;
  private isSimulated: boolean = true;

  async connect(url: string): Promise<RobotState> {
    if (!url || url === 'simulation') {
      this.isSimulated = true;
      return { connected: true, isSimulated: true };
    }

    try {
      // Dynamic import of the SDK as recommended for esm.run
      // @ts-ignore
      const { ReachyMini } = await import(/* @vite-ignore */ 'https://esm.run/@pollen-robotics/reachy-mini-sdk@v1.0.0');
      this.reachy = await ReachyMini.connect(url);
      this.isSimulated = false;
      return { connected: true, isSimulated: false };
    } catch (error) {
      console.warn("Failed to connect to real robot, falling back to simulation.", error);
      this.isSimulated = true;
      return { connected: true, isSimulated: true, error: "Connection failed, using simulation mode." };
    }
  }

  async expressMood(mood: Mood) {
    if (this.isSimulated || !this.reachy) {
      console.log(`[Simulated Robot] Expressing mood: ${mood}`);
      return;
    }

    // Mapping moods to movement patterns
    switch (mood) {
      case 'happy':
        // Fast alternating antenna motion
        await this.reachy.gotoTarget({
          antennas: { left: 45, right: -45 },
          duration: 0.5
        });
        await this.reachy.gotoTarget({
          antennas: { left: -45, right: 45 },
          duration: 0.5
        });
        break;
      case 'sad':
        // Slow downward movement
        await this.reachy.gotoTarget({
          head: { roll: 0, pitch: 30, yaw: 0 },
          antennas: { left: -90, right: -90 },
          duration: 2.0
        });
        break;
      case 'stressed':
        // Rapid jitter motion
        for (let i = 0; i < 5; i++) {
          await this.reachy.gotoTarget({
            head: { roll: (Math.random() - 0.5) * 10, pitch: (Math.random() - 0.5) * 10, yaw: (Math.random() - 0.5) * 10 },
            duration: 0.1
          });
        }
        break;
      case 'neutral':
        // Minimal movement
        await this.reachy.gotoTarget({
          head: { roll: 0, pitch: 0, yaw: 0 },
          antennas: { left: 0, right: 0 },
          duration: 1.0
        });
        break;
    }
  }

  async greet() {
    if (this.isSimulated || !this.reachy) {
      console.log("[Simulated Robot] Hello!");
      return;
    }
    await this.reachy.gotoTarget({
      head: { roll: 0, pitch: -10, yaw: 0 },
      antennas: { left: 20, right: 20 },
      duration: 1.0
    });
  }
}

export const robotController = new RobotController();
