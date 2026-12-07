import test from 'node:test';
import assert from 'node:assert/strict';
import {
  convertOverworldToNether,
  convertNetherToOverworld,
  calculateTravelMetrics,
  calculateCraftingRequirements,
  totalXpForLevel,
  calculateXpRequired,
  calculateAnvilPenalty,
  calculateProjectProgress,
} from './minecraftCalc';

test('convertOverworldToNether divides X and Z by 8 and calculates chunk & region', () => {
  const res = convertOverworldToNether(1600, 64, -800);
  assert.equal(res.x, 200);
  assert.equal(res.y, 64);
  assert.equal(res.z, -100);
  assert.equal(res.chunkX, 12);
  assert.equal(res.chunkZ, -7);
  assert.equal(res.regionFile, 'r.0.-1.mca');
  assert.equal(res.isNetherRoof, false);
});

test('convertOverworldToNether flags Nether roof when Y >= 128', () => {
  const roof = convertOverworldToNether(80, 128, 80);
  assert.equal(roof.isNetherRoof, true);
});

test('convertNetherToOverworld multiplies X and Z by 8', () => {
  const res = convertNetherToOverworld(-125, 70, 250);
  assert.equal(res.x, -1000);
  assert.equal(res.y, 70);
  assert.equal(res.z, 2000);
});

test('calculateTravelMetrics computes exact Euclidean distance and ice boat tunnel distance', () => {
  const res = calculateTravelMetrics(0, 0, 800, 600);
  assert.equal(res.distance2D, 1000);
  assert.equal(res.netherDistance2D, 125);
  assert.equal(res.metrics.length, 4);
  assert.equal(res.metrics[3].formattedTime, '2s');
});

test('calculateCraftingRequirements computes Beacon Pyramid stacks and ingots', () => {
  const res = calculateCraftingRequirements('beacon-pyramid', 1);
  assert.equal(res.totalBlocksOrItems, 164);
  assert.equal(res.stacks, 2);
  assert.equal(res.remainder, 36);
  assert.equal(res.materials[1].amount, 1476);
});

test('calculateCraftingRequirements scales hoppers accurately', () => {
  const res = calculateCraftingRequirements('hopper', 16);
  assert.equal(res.totalBlocksOrItems, 16);
  assert.equal(res.materials[0].amount, 80);
  assert.equal(res.materials[0].stacks, 1);
  assert.equal(res.materials[0].remainder, 16);
});

test('totalXpForLevel matches official Minecraft Java XP breakpoints', () => {
  assert.equal(totalXpForLevel(0), 0);
  assert.equal(totalXpForLevel(16), 352);
  assert.equal(totalXpForLevel(30), 1395);
  assert.equal(totalXpForLevel(31), 1507);
  assert.equal(totalXpForLevel(32), 1628);
});

test('calculateXpRequired computes level delta and XP bottles', () => {
  const res = calculateXpRequired(0, 30);
  assert.equal(res.xpDelta, 1395);
  assert.equal(res.bottlesEstimate, 200);
});

test('calculateAnvilPenalty detects Survival 40-level limit', () => {
  const safe = calculateAnvilPenalty(3, 10);
  assert.equal(safe.penaltyLevels, 7);
  assert.equal(safe.totalLevels, 17);
  assert.equal(safe.tooExpensive, false);

  const blocked = calculateAnvilPenalty(5, 12);
  assert.equal(blocked.penaltyLevels, 31);
  assert.equal(blocked.totalLevels, 43);
  assert.equal(blocked.tooExpensive, true);
});

test('calculateProjectProgress computes missing resources and completion percentage', () => {
  const res = calculateProjectProgress('faro-netherite-4');
  assert.equal(res.rows[0].missing, 36);
  assert.equal(res.rows[1].missing, 660);
  assert.equal(res.completionPercent, 79);

  const custom = calculateProjectProgress('faro-netherite-4', {
    'netherite-blocks': 164,
    diamonds: 2560,
    'gold-ingots': 512,
    emeralds: 512,
  });
  assert.equal(custom.completionPercent, 100);
  assert.equal(custom.rows.every((r) => r.missing === 0), true);
});
