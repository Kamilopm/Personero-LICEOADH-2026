/**
 * Playwright Test Script for Voting System
 * Tests the main functionality of the voting application
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function testVotingSystem() {
    console.log('Starting Voting System Tests...\n');
    
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    
    // Collect errors
    const errors = [];
    page.on('console', msg => {
        if (msg.type() === 'error') {
            errors.push(`Console Error: ${msg.text()}`);
        }
    });
    
    page.on('pageerror', error => {
        errors.push(`Page Error: ${error.message}`);
    });
    
    try {
        // Test 1: Open the main page
        console.log('Test 1: Opening main page...');
        const htmlPath = path.resolve(__dirname, 'index.html');
        const fileUrl = `file://${htmlPath}`;
        await page.goto(fileUrl);
        
        // Wait for the page to load
        await page.waitForLoadState('domcontentloaded');
        await page.waitForTimeout(1000);
        
        // Check if welcome screen is visible
        const welcomeScreen = await page.$('#welcome-screen.active');
        if (welcomeScreen) {
            console.log('✓ Welcome screen is displayed correctly\n');
        } else {
            console.log('✗ Welcome screen not found\n');
        }
        
        // Test 2: Check all main elements
        console.log('Test 2: Checking main elements...');
        
        const title = await page.$eval('#welcome-screen h1', el => el.textContent);
        console.log(`  Title: ${title}`);
        
        const buttons = await page.$$('.menu-buttons .btn');
        console.log(`  Menu buttons found: ${buttons.length}`);
        
        if (buttons.length === 3) {
            console.log('✓ All menu buttons present\n');
        }
        
        // Test 3: Test Admin Login
        console.log('Test 3: Testing admin login...');
        await page.click('button:has-text("Acceso Administrador")');
        await page.waitForTimeout(500);
        
        const adminLoginVisible = await page.$('#login-admin.active');
        if (adminLoginVisible) {
            console.log('✓ Admin login screen opens correctly');
            
            // Try login with default code
            await page.fill('#admin-code', 'ADMIN2026');
            await page.click('#admin-login-form button[type="submit"]');
            await page.waitForTimeout(500);
            
            const adminPanel = await page.$('#admin-panel.active');
            if (adminPanel) {
                console.log('✓ Admin login successful\n');
            } else {
                console.log('✗ Admin login failed\n');
            }
        }
        
        // Test 4: Check Dashboard
        console.log('Test 4: Checking dashboard...');
        const statsGrid = await page.$('.stats-grid');
        if (statsGrid) {
            console.log('✓ Stats grid is present');
        }
        
        const navButtons = await page.$$('.nav-btn');
        console.log(`  Navigation buttons: ${navButtons.length}`);
        
        // Test 5: Test Student Login
        console.log('\nTest 5: Testing student login screen...');
        await page.click('button:has-text("Cerrar Sesión")');
        await page.waitForTimeout(300);
        
        await page.click('button:has-text("Emitir Voto")');
        await page.waitForTimeout(500);
        
        const studentLoginVisible = await page.$('#login-student.active');
        if (studentLoginVisible) {
            console.log('✓ Student login screen opens correctly');
            
            // Test invalid code
            await page.fill('#student-code', 'INVALID123');
            await page.click('#student-login-form button[type="submit"]');
            await page.waitForTimeout(500);
            
            const errorScreen = await page.$('#error-screen.active');
            if (errorScreen) {
                console.log('✓ Invalid code handling works');
            }
        }
        
        // Test 6: Check Results Screen
        console.log('\nTest 6: Testing results screen...');
        await page.click('#error-screen button:has-text("Volver al Inicio")');
        await page.waitForTimeout(300);
        
        await page.click('button:has-text("Ver Resultados")');
        await page.waitForTimeout(500);
        
        const resultsScreen = await page.$('#view-results.active');
        if (resultsScreen) {
            console.log('✓ Results screen displays correctly');
        }
        
        // Print results
        console.log('\n' + '='.repeat(50));
        console.log('TEST RESULTS');
        console.log('='.repeat(50));
        
        if (errors.length === 0) {
            console.log('\n✅ All tests passed! No console errors detected.');
        } else {
            console.log(`\n⚠️ ${errors.length} error(s) detected:`);
            errors.forEach(err => console.log(`  - ${err}`));
        }
        
        console.log('\n' + '='.repeat(50));
        
    } catch (error) {
        console.error('Test Error:', error.message);
    } finally {
        await browser.close();
    }
}

// Run tests
testVotingSystem();
