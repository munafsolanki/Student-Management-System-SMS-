async function run() {
    // 1. Register a student
    console.log("Registering newly...");
    const regRes = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: "Test Student", email: "test" + Date.now() + "@test.com", password: "123", role: "Student"})
    });
    const regData = await regRes.json();
    console.log("REG:", regData);

    const token = regData.token;
    if (!token) {
        console.log("FAILED TO REGISTER");
        return;
    }

    // 2. Fetch catalog
    const catRes = await fetch('http://localhost:5000/api/student/catalog', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const catalog = await catRes.json();
    console.log("CATALOG:", catalog.length, "items");
    
    if (catalog.length === 0) return console.log("No courses");

    const courseId = catalog[0]._id;

    // 3. Enroll
    console.log("Enrolling in", courseId);
    const enRes = await fetch('http://localhost:5000/api/student/enroll', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId })
    });
    
    console.log("ENROLL STATUS:", enRes.status);
    const enData = await enRes.json();
    console.log("ENROLL RESP:", enData);
}
run();
