function searchHostel(event) {
    event.preventDefault();

    const city = document.getElementById("city").value.toLowerCase().trim();
    const type = document.getElementById("hostelType").value;
    const hostels = document.querySelectorAll("#hostels .card");
    let found = 0;

    hostels.forEach(function(hostel) {
        const location = hostel.innerText.toLowerCase();
        const hostelType = hostel.getAttribute("data-type");

        const cityMatch = city === "" || location.includes(city);
        const typeMatch = type === "" || hostelType === type;

        if (cityMatch && typeMatch) {
            hostel.style.display = "";
            found++;
        } else {
            hostel.style.display = "none";
        }
    });

    if (city === "" && type === "") {
        document.getElementById("message").innerText =
            "Please enter a city or select a hostel type.";
    } else if (found === 0) {
        document.getElementById("message").innerText =
            "No matching hostel found.";
    } else {
        document.getElementById("message").innerText =
            found + " hostel(s) found.";
    }
}

function initializeHeroScene() {
    const canvas = document.getElementById("hero3d");

    if (!canvas || !window.THREE) {
        return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            alpha: true,
            antialias: true
        });
    } catch (error) {
        console.error("Three.js hero could not initialize WebGL.", error);
        return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 2));
    const keyLight = new THREE.DirectionalLight(0xffd18a, 3);
    keyLight.position.set(-3, 5, 6);
    scene.add(keyLight);

    const hostel = new THREE.Group();
    scene.add(hostel);

    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xf4eee2,
        roughness: 0.8
    });
    const roofMaterial = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.7
    });
    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x67d5ca,
        emissive: 0x145e59,
        emissiveIntensity: 0.5
    });

    const building = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 2.2, 1.4),
        wallMaterial
    );
    building.position.y = -0.35;
    hostel.add(building);

    const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.85, 1.15, 4),
        roofMaterial
    );
    roof.position.y = 1.32;
    roof.rotation.y = Math.PI / 4;
    hostel.add(roof);

    [-0.65, 0.65].forEach(function(x) {
        [-0.55, 0.25].forEach(function(y) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.38, 0.42, 0.06),
                windowMaterial
            );
            windowMesh.position.set(x, y, 0.74);
            hostel.add(windowMesh);
        });
    });

    const door = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.9, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x123b5d })
    );
    door.position.set(0, -1, 0.75);
    hostel.add(door);

    const decorations = [];
    for (let i = 0; i < 18; i++) {
        const geometry = i % 2 === 0
            ? new THREE.IcosahedronGeometry(0.12, 0)
            : new THREE.SphereGeometry(0.09, 8, 8);
        const material = new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0xffd18a : 0x9de5d9,
            roughness: 0.5
        });
        const shape = new THREE.Mesh(geometry, material);
        shape.position.set(
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 2
        );
        shape.userData.floatOffset = Math.random() * Math.PI * 2;
        shape.userData.baseY = shape.position.y;
        scene.add(shape);
        decorations.push(shape);
    }

    function resizeScene() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        if (!width || !height) {
            return;
        }

        camera.aspect = width / height;
        camera.position.x = width < 600 ? 0 : 1.8;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        hostel.scale.setScalar(width < 600 ? 0.72 : 1);
        hostel.position.x = width < 600 ? 0 : 2.4;
        renderer.render(scene, camera);
    }

    window.addEventListener("resize", resizeScene);
    resizeScene();

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animationFrame;

    function animate() {
        renderer.render(scene, camera);

        if (motionPreference.matches) {
            return;
        }

        const time = performance.now() * 0.001;
        hostel.rotation.y = Math.sin(time * 0.35) * 0.12;
        hostel.position.y = Math.sin(time * 0.7) * 0.08;

        decorations.forEach(function(shape) {
            shape.position.y = shape.userData.baseY +
                Math.sin(time + shape.userData.floatOffset) * 0.16;
            shape.rotation.x += 0.002;
            shape.rotation.y += 0.003;
        });

        animationFrame = window.requestAnimationFrame(animate);
    }

    animate();
    window.addEventListener("pagehide", function() {
        window.cancelAnimationFrame(animationFrame);
        renderer.dispose();
    }, { once: true });
}

initializeHeroScene();

const defaultHostelFacilities = "Gym, Mess, Library, Transport, Wi-Fi";

function createFacilitiesElement(className) {
    const element = document.createElement("p");
    element.className = className;

    const label = document.createElement("strong");
    label.textContent = "Facilities: ";
    element.appendChild(label);
    element.appendChild(document.createTextNode(defaultHostelFacilities));

    return element;
}

function showDetails(name, city, rent, vacant, occupied) {
    document.getElementById("modalTitle").innerText =
        name + " - Hostel Details";

    document.getElementById("modalBody").innerHTML = `
        <p><strong>Hostel:</strong> ${name}</p>
        <p><strong>City:</strong> ${city}</p>
        <p><strong>Monthly Rent:</strong> Rs. ${rent}</p>
        <p><strong>Rooms Available:</strong> ${vacant}</p>
        <p><strong>Rooms Occupied:</strong> ${occupied}</p>
        <div id="modalFacilities"></div>

        <hr>
        <h5>Book Your Room</h5>

        <form id="bookingForm" onsubmit="submitBooking(event)">
            <label class="form-label" for="studentNameBooking">
                Your Name
            </label>
            <input
                type="text"
                id="studentNameBooking"
                class="form-control mb-3"
                placeholder="Enter your name"
                required>

            <label class="form-label" for="studentPhoneBooking">
                Mobile Number
            </label>
            <input
                type="tel"
                id="studentPhoneBooking"
                class="form-control mb-3"
                placeholder="Enter mobile number"
                pattern="[0-9]{10}"
                maxlength="10"
                required>

            <label class="form-label" for="roomType">
                Choose Room Type
            </label>
            <select id="roomType" class="form-select mb-3" required>
                <option value="">Select room type</option>
                <option value="1 Seater">1 Seater</option>
                <option value="2 Seater">2 Seater</option>
                <option value="4 Seater">4 Seater</option>
            </select>

            <button type="submit" class="btn btn-primary w-100">
                Submit Booking
            </button>

            <p id="bookingMessage" class="mt-3"></p>
        </form>
    `;

    document.getElementById("modalFacilities").appendChild(
        createFacilitiesElement("mb-3")
    );

    const modalElement = document.getElementById("hostelModal");
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    modal.show();
}

document.querySelectorAll("#hostels .card").forEach(function(card) {
    const vacant = card.getAttribute("data-vacant");
    const occupied = card.getAttribute("data-occupied");
    const button = card.querySelector(".btn");

    if (button) {
        button.parentElement.insertBefore(
            createFacilitiesElement(
                "card-text hostel-facilities"
            ),
            button
        );
    }

    if (vacant !== null && occupied !== null && button) {
        button.insertAdjacentHTML(
            "beforebegin",
            '<p class="card-text room-status">' +
                '<strong>Rooms Available:</strong> ' + vacant +
                ' &nbsp; <strong>Rooms Occupied:</strong> ' + occupied +
            '</p>'
        );
    }
});

function submitBooking(event) {
    event.preventDefault();

    const name = document.getElementById("studentNameBooking").value;
    const room = document.getElementById("roomType").value;

    document.getElementById("bookingMessage").innerText =
        "Thank you, " + name +
        "! Your " + room + " room booking enquiry has been submitted.";

    document.getElementById("bookingMessage").className =
        "alert alert-success mt-3";

    document.getElementById("bookingForm").reset();
}


const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", function(event) {
        event.preventDefault();

        document.getElementById("formMessage").innerText =
            "Thank you! Your enquiry has been submitted.";

        this.reset();
    });
}

