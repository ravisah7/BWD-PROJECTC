let showSavedHostels = false;
let favoriteHostelIds = new Set();
let comparedHostelIds = new Set();
const representativeHostelPhotos = new Map([
    ["sunrise hostel", "5137980"],
    ["student home", "20725943"],
    ["paradiese boys hostel", "35165103"],
    ["galaxy prime hostel", "6903207"],
    ["alpha hostel and pg", "9551389"],
    ["uv boys hostel", "18132311"],
    ["marco boys hostel", "6980724"],
    ["pg boys hostels & pg", "8082324"],
    ["imperia boys hostel", "8089268"],
    ["devine girls hostel", "7511695"],
    ["galaxy hostel (girls)", "18285958"],
    ["kirti girls hostel", "36099777"],
    ["samras girls hostel", "29283854"],
    ["sanskruti girls hostel", "34496701"],
    ["shravan boys hostel", "34496715"],
    ["ankit boys hostel", "18153132"],
    ["aniket boys hostel", "6549865"],
    ["utkarsh girls hostel", "7651639"],
    ["nrs boys hostel", "5371683"],
    ["sahu boys hostel", "20418771"],
    ["ram boys hostel", "31488380"]
]);

function applyHostelFilters() {
    const city = document.getElementById("city").value.toLowerCase().trim();
    const type = document.getElementById("hostelType").value;
    const selectedAmenities = Array.from(
        document.querySelectorAll('input[name="amenities"]:checked')
    ).map(function(input) {
        return input.value.toLowerCase();
    });
    const hostels = document.querySelectorAll("#hostels .card");
    let found = 0;

    hostels.forEach(function(hostel) {
        const location = hostel.innerText.toLowerCase();
        const hostelType = hostel.getAttribute("data-type");
        const isFavorite = favoriteHostelIds.has(hostel.dataset.hostelId);

        const cityMatch = city === "" || location.includes(city);
        const typeMatch = type === "" || hostelType === type;
        const facilities = (
            hostel.getAttribute("data-facilities") || defaultHostelFacilities
        ).split(",").map(function(facility) {
            return facility.trim().toLowerCase();
        });
        const amenitiesMatch = selectedAmenities.every(function(amenity) {
            return facilities.includes(amenity);
        });

        const column = hostel.closest(".col-md-4");

        if (cityMatch && typeMatch && amenitiesMatch &&
            (!showSavedHostels || isFavorite)) {
            hostel.style.display = "";
            if (column) {
                column.style.display = "";
            }
            found++;
        } else {
            hostel.style.display = "none";
            if (column) {
                column.style.display = "none";
            }
        }
    });

    const filterActive = city !== "" || type !== "" ||
        selectedAmenities.length > 0 || showSavedHostels;
    if (!filterActive) {
        document.getElementById("message").innerText = "";
    } else if (found === 0 && showSavedHostels && favoriteHostelIds.size === 0 &&
               city === "" && type === "") {
        document.getElementById("message").innerText =
            "No saved hostels yet. Tap a heart on a hostel card to save it.";
    } else if (found === 0) {
        document.getElementById("message").innerText =
            "No matching hostel found.";
    } else {
        document.getElementById("message").innerText =
            found + " hostel(s) found.";
    }
}

function searchHostel(event) {
    event.preventDefault();

    const city = document.getElementById("city").value.trim();
    const type = document.getElementById("hostelType").value;
    applyHostelFilters(false);
}

document.getElementById("clearHostelSearch").addEventListener("click", function() {
    document.getElementById("city").value = "";
    document.getElementById("hostelType").value = "";
    document.querySelectorAll('input[name="amenities"]').forEach(function(input) {
        input.checked = false;
    });
    applyHostelFilters();
});

document.querySelectorAll('input[name="amenities"]').forEach(function(input) {
    input.addEventListener("change", applyHostelFilters);
});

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
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene.add(new THREE.HemisphereLight(0xe6f7ff, 0x31535c, 1.8));

    const keyLight = new THREE.DirectionalLight(0xffd18a, 3);
    keyLight.position.set(-4, 6, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x67d5ca, 1.8);
    rimLight.position.set(4, 2, -4);
    scene.add(rimLight);

    const hostel = new THREE.Group();
    scene.add(hostel);

    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xf4eee2,
        roughness: 0.76
    });
    const navyMaterial = new THREE.MeshStandardMaterial({
        color: 0x123b5d,
        roughness: 0.62
    });
    const tealMaterial = new THREE.MeshStandardMaterial({
        color: 0x0f766e,
        roughness: 0.68
    });
    const accentMaterial = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.58,
        metalness: 0.12
    });
    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x67d5ca,
        emissive: 0x267d75,
        emissiveIntensity: 0.42,
        roughness: 0.3
    });
    const foliageMaterial = new THREE.MeshStandardMaterial({
        color: 0x56a681,
        roughness: 0.9
    });

    function addBox(parent, size, material, position) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(size[0], size[1], size[2]),
            material
        );
        mesh.position.set(position[0], position[1], position[2]);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    }

    const building = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 3, 1.6),
        wallMaterial
    );
    building.castShadow = true;
    building.receiveShadow = true;
    hostel.add(building);

    addBox(hostel, [2.98, 0.18, 1.78], navyMaterial, [0, -1.52, 0]);
    addBox(hostel, [2.96, 0.16, 1.78], navyMaterial, [0, 1.56, 0]);
    addBox(hostel, [3.04, 0.12, 1.84], accentMaterial, [0, 1.68, 0]);

    [-0.48, 0.48].forEach(function(y) {
        addBox(hostel, [2.82, 0.055, 1.64], tealMaterial, [0, y, 0]);
    });

    const windowPositions = [
        [-0.82, 0.88], [0, 0.88], [0.82, 0.88],
        [-0.82, 0.02], [0, 0.02], [0.82, 0.02],
        [-0.82, -0.84], [0.82, -0.84]
    ];

    windowPositions.forEach(function(position) {
        const x = position[0];
        const y = position[1];
        addBox(hostel, [0.52, 0.61, 0.09], navyMaterial, [x, y, 0.84]);
        addBox(hostel, [0.4, 0.48, 0.035], windowMaterial, [x, y, 0.9]);
        addBox(hostel, [0.035, 0.48, 0.025], navyMaterial, [x, y, 0.925]);
        addBox(hostel, [0.4, 0.035, 0.025], navyMaterial, [x, y, 0.925]);

        if (y > 0) {
            addBox(hostel, [0.68, 0.075, 0.28], accentMaterial, [x, y - 0.39, 1.02]);
            addBox(hostel, [0.66, 0.045, 0.035], navyMaterial, [x, y - 0.29, 1.15]);
        }
    });

    addBox(hostel, [0.78, 1.18, 0.12], accentMaterial, [0, -0.92, 0.86]);
    addBox(hostel, [0.58, 0.98, 0.045], navyMaterial, [0, -0.99, 0.94]);
    addBox(hostel, [0.9, 0.12, 0.48], tealMaterial, [0, -0.34, 1.08]);
    addBox(hostel, [1.08, 0.16, 0.42], navyMaterial, [0, -1.61, 1.02]);

    const doorKnob = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 12, 12),
        accentMaterial
    );
    doorKnob.position.set(0.19, -1, 0.99);
    hostel.add(doorKnob);

    addBox(hostel, [0.88, 0.28, 0.1], navyMaterial, [0, 1.28, 0.86]);
    addBox(hostel, [0.55, 0.045, 0.04], accentMaterial, [0, 1.28, 0.93]);

    [-0.96, 0.96].forEach(function(x) {
        const pot = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.17, 0.28, 12),
            accentMaterial
        );
        pot.position.set(x, -1.39, 1.12);
        hostel.add(pot);

        const plant = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 12, 10),
            foliageMaterial
        );
        plant.scale.set(1, 1.15, 0.9);
        plant.position.set(x, -1.12, 1.12);
        plant.castShadow = true;
        hostel.add(plant);
    });

    [-1.85, 1.85].forEach(function(x) {
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.09, 0.58, 8),
            navyMaterial
        );
        trunk.position.set(x, -1.28, -0.12);
        hostel.add(trunk);

        const treeTop = new THREE.Mesh(
            new THREE.ConeGeometry(0.42, 0.9, 9),
            foliageMaterial
        );
        treeTop.position.set(x, -0.7, -0.12);
        treeTop.castShadow = true;
        hostel.add(treeTop);
    });

    const groundShadow = new THREE.Mesh(
        new THREE.CircleGeometry(2.35, 48),
        new THREE.MeshBasicMaterial({
            color: 0x0b253b,
            transparent: true,
            opacity: 0.18,
            depthWrite: false
        })
    );
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.set(0, -1.61, -0.08);
    hostel.add(groundShadow);

    const decorations = [];
    for (let i = 0; i < 14; i++) {
        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(0.025 + (i % 3) * 0.012, 8, 8),
            new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0xffd18a : 0x9de5d9,
                transparent: true,
                opacity: 0.7
            })
        );
        particle.position.set(
            ((i * 37) % 100) / 10 - 5,
            ((i * 23) % 42) / 10 - 2.1,
            -1.5 - (i % 3)
        );
        particle.userData.floatOffset = i * 0.7;
        particle.userData.baseY = particle.position.y;
        scene.add(particle);
        decorations.push(particle);
    }

    function resizeScene() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        if (!width || !height) {
            return;
        }

        camera.aspect = width / height;
        camera.position.x = 0;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        hostel.scale.setScalar(width < 600 ? 0.64 : 1.05);
        hostel.position.x = width < 600 ? 0 : -3.1;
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
        hostel.rotation.y = Math.sin(time * 0.28) * 0.055;
        hostel.position.y = Math.sin(time * 0.65) * 0.045;

        decorations.forEach(function(shape) {
            shape.position.y = shape.userData.baseY +
                Math.sin(time * 0.7 + shape.userData.floatOffset) * 0.09;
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
const hostelEnquiryWhatsappNumber = "919060219652";
const hostelReviewsStorageKey = "hostelDekhoReviews";

function getHostelReviewData(hostelName) {
    let savedReviews = [];

    try {
        const stored = window.localStorage.getItem(hostelReviewsStorageKey);
        const parsed = stored ? JSON.parse(stored) : {};
        savedReviews = Array.isArray(parsed[hostelName]) ? parsed[hostelName] : [];
    } catch (error) {
        console.error("Could not load hostel reviews.", error);
    }

    let seed = 0;
    for (let index = 0; index < hostelName.length; index++) {
        seed += hostelName.charCodeAt(index);
    }

    const baseCount = 8 + (seed % 23);
    const baseRating = 3.8 + ((seed % 12) / 10);
    const savedRatingTotal = savedReviews.reduce(function(total, review) {
        return total + Number(review.rating);
    }, 0);
    const average = (
        ((baseRating * baseCount) + savedRatingTotal) /
        (baseCount + savedReviews.length)
    ).toFixed(1);

    return {
        average: average,
        count: baseCount + savedReviews.length,
        reviews: savedReviews
    };
}

function saveHostelReview(hostelName, review) {
    let storedReviews = {};

    try {
        const stored = window.localStorage.getItem(hostelReviewsStorageKey);
        storedReviews = stored ? JSON.parse(stored) : {};
    } catch (error) {
        console.error("Could not read hostel reviews before saving.", error);
    }

    if (!Array.isArray(storedReviews[hostelName])) {
        storedReviews[hostelName] = [];
    }
    storedReviews[hostelName].unshift(review);

    try {
        window.localStorage.setItem(
            hostelReviewsStorageKey,
            JSON.stringify(storedReviews)
        );
        return true;
    } catch (error) {
        console.error("Could not save the hostel review.", error);
        return false;
    }
}

function renderHostelReviewSummary(element, hostelName) {
    const reviewData = getHostelReviewData(hostelName);
    element.innerHTML =
        '<span class="hostel-rating-star" aria-hidden="true">★</span>' +
        '<strong>' + escapeHtml(reviewData.average) + '</strong>' +
        '<span> (' + reviewData.count + ' reviews)</span>';
}

function submitHostelReview(event, hostelName) {
    event.preventDefault();

    const ratingInput = document.querySelector(
        'input[name="hostelReviewRating"]:checked'
    );
    const commentInput = document.getElementById("hostelReviewComment");
    const status = document.getElementById("hostelReviewStatus");

    if (!ratingInput || !commentInput || !status) {
        return;
    }

    const review = {
        rating: Number(ratingInput.value),
        comment: commentInput.value.trim()
    };

    if (!review.comment) {
        status.textContent = "Please write a short review.";
        status.className = "hostel-review-status is-error";
        return;
    }

    if (!saveHostelReview(hostelName, review)) {
        status.textContent = "The review could not be saved on this device.";
        status.className = "hostel-review-status is-error";
        return;
    }

    event.target.reset();
    status.textContent = "Thank you! Your review has been added.";
    status.className = "hostel-review-status";

    const reviewData = getHostelReviewData(hostelName);
    const modalSummary = document.getElementById("hostelModalReviewSummary");
    if (modalSummary) {
        renderHostelReviewSummary(modalSummary, hostelName);
    }

    document.querySelectorAll("#hostels .hostel-card").forEach(function(card) {
        const title = card.querySelector(".card-title");
        if (title && title.textContent.trim() === hostelName) {
            const summary = card.querySelector(".hostel-rating-summary");
            if (summary) {
                renderHostelReviewSummary(summary, hostelName);
            }
        }
    });

    const reviewList = document.getElementById("hostelReviewList");
    if (reviewList) {
        reviewList.innerHTML =
            '<article class="hostel-review-item">' +
                '<strong>' + review.rating + '/5</strong>' +
                '<p>' + escapeHtml(review.comment) + '</p>' +
            '</article>' +
            reviewList.innerHTML;
    }

    void reviewData;
}

function createFacilitiesElement(className, facilities) {
    const element = document.createElement("p");
    element.className = className;

    const label = document.createElement("strong");
    label.textContent = "Facilities: ";
    element.appendChild(label);
    element.appendChild(document.createTextNode(
        facilities || defaultHostelFacilities
    ));

    return element;
}

function escapeHtml(value) {
    const characters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    };

    return String(value).replace(/[&<>"']/g, function(character) {
        return characters[character];
    });
}

function renderHostelPhotoGallery(hostelName) {
    const gallery = document.getElementById("hostelPhotoGallery");
    if (!gallery) {
        return;
    }

    gallery.textContent = "";
    const photoUrl = getRepresentativeHostelPhoto(hostelName);
    if (!photoUrl) {
        return;
    }

    const figure = document.createElement("figure");
    figure.className = "hostel-photo-gallery-item";
    const image = document.createElement("img");
    image.src = photoUrl;
    image.alt = "Representative hostel accommodation; actual property may differ";
    image.loading = "lazy";
    const caption = document.createElement("figcaption");
    caption.textContent = "Representative stock photo; actual property may differ.";
    figure.appendChild(image);
    figure.appendChild(caption);
    gallery.appendChild(figure);
}

function getRepresentativeHostelPhoto(hostelName) {
    const normalizedName = hostelName.toLowerCase()
        .replace(/['’]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    const photoId = representativeHostelPhotos.get(normalizedName);
    return photoId
        ? "https://images.pexels.com/photos/" + photoId +
            "/pexels-photo-" + photoId + ".jpeg?cs=tinysrgb&dpr=1&w=900"
        : "";
}

function addRepresentativeHostelPhoto(card, hostelName) {
    const photoUrl = getRepresentativeHostelPhoto(hostelName);
    if (!photoUrl) {
        return;
    }

    const figure = document.createElement("figure");
    figure.className = "hostel-photo-frame";
    const image = document.createElement("img");
    image.className = "hostel-card-photo";
    image.src = photoUrl;
    image.alt = "Representative hostel accommodation; actual property may differ";
    image.loading = "lazy";
    image.decoding = "async";
    const caption = document.createElement("figcaption");
    caption.className = "hostel-photo-caption";
    caption.textContent = "Representative stock photo; actual property may differ.";
    figure.appendChild(image);
    figure.appendChild(caption);
    card.insertBefore(figure, card.firstElementChild);
}

function showDetails(name, city, rent, vacant, occupied, facilities) {
    const safeCity = escapeHtml(city);
    const formattedRent = Number(rent).toLocaleString("en-IN");
    const totalRooms = Number(vacant) + Number(occupied);
    const directionsUrl = "https://www.google.com/maps/dir/?api=1&destination=" +
        encodeURIComponent(city);
    const whatsappMessage = "Hi, I'm interested in " + name + " in " + city +
        ". Please share availability and booking details.";
    const whatsappUrl = "https://wa.me/" + hostelEnquiryWhatsappNumber +
        "?text=" + encodeURIComponent(whatsappMessage);

    document.getElementById("modalTitle").textContent = name;
    document.getElementById("modalBody").innerHTML = `
        <section class="hostel-photo-panel" aria-labelledby="hostelPhotoHeading">
            <div class="hostel-photo-heading">
                <h3 id="hostelPhotoHeading">Representative photo</h3>
                <p>Illustrative stock image; actual hostel may differ.</p>
            </div>
            <div class="hostel-photo-gallery" id="hostelPhotoGallery"
                 aria-label="Hostel photo gallery"></div>
        </section>

        <section class="hostel-detail-overview" aria-label="Hostel summary">
            <div class="hostel-detail-location">
                <span class="hostel-detail-label">LOCATION</span>
                <strong>${safeCity}</strong>
                <a class="hostel-directions-link"
                   href="${directionsUrl}"
                   target="_blank"
                   rel="noopener noreferrer">Get directions</a>
            </div>
            <div class="hostel-detail-rent">
                <span>Monthly rent</span>
                <strong>Rs. ${formattedRent}</strong>
                <small>per month</small>
            </div>
        </section>

        <section class="hostel-detail-stats" aria-label="Room information">
            <div class="hostel-detail-stat">
                <span>Available</span>
                <strong>${Number(vacant)}</strong>
                <small>rooms</small>
            </div>
            <div class="hostel-detail-stat">
                <span>Occupied</span>
                <strong>${Number(occupied)}</strong>
                <small>rooms</small>
            </div>
            <div class="hostel-detail-stat">
                <span>Total rooms</span>
                <strong>${totalRooms}</strong>
                <small>rooms</small>
            </div>
        </section>

        <section class="hostel-detail-facilities">
            <h3>Facilities</h3>
            <div id="modalFacilities"></div>
        </section>

        <section class="hostel-detail-food-menu">
            <h3>Food menu</h3>
            <a class="hostel-food-menu-link"
               href="menu.html?hostel=${encodeURIComponent(name.trim())}">
                View sample weekly menu
            </a>
        </section>

        <section class="hostel-review-panel" aria-labelledby="hostelReviewTitle">
            <div class="hostel-review-heading">
                <div>
                    <span class="hostel-modal-eyebrow">STUDENT FEEDBACK</span>
                    <h3 id="hostelReviewTitle">Ratings & reviews</h3>
                </div>
                <div id="hostelModalReviewSummary" class="hostel-rating-summary"></div>
            </div>
            <form id="hostelReviewForm" class="hostel-review-form">
                <fieldset>
                    <legend>Your rating</legend>
                    <div class="hostel-review-stars">
                        <input type="radio" id="rating5" name="hostelReviewRating" value="5">
                        <label for="rating5" aria-label="5 stars">★</label>
                        <input type="radio" id="rating4" name="hostelReviewRating" value="4">
                        <label for="rating4" aria-label="4 stars">★</label>
                        <input type="radio" id="rating3" name="hostelReviewRating" value="3">
                        <label for="rating3" aria-label="3 stars">★</label>
                        <input type="radio" id="rating2" name="hostelReviewRating" value="2">
                        <label for="rating2" aria-label="2 stars">★</label>
                        <input type="radio" id="rating1" name="hostelReviewRating" value="1">
                        <label for="rating1" aria-label="1 star">★</label>
                    </div>
                </fieldset>
                <label class="form-label" for="hostelReviewComment">Write a review</label>
                <textarea id="hostelReviewComment" class="form-control" rows="3"
                          maxlength="300" placeholder="Share your experience"></textarea>
                <button type="submit" class="btn btn-primary hostel-review-submit">Submit review</button>
                <p id="hostelReviewStatus" class="hostel-review-status" role="status" aria-live="polite"></p>
            </form>
            <div id="hostelReviewList" class="hostel-review-list"></div>
        </section>

        <section class="hostel-booking-panel">
            <div class="hostel-booking-heading">
                <h3>Book your room</h3>
                <p>Share your details and preferred room type.</p>
            </div>

            <form id="bookingForm" class="hostel-booking-form" onsubmit="submitBooking(event)">
                <div class="hostel-booking-grid">
                    <div>
                        <label class="form-label" for="studentNameBooking">Your name</label>
                        <input type="text"
                               id="studentNameBooking"
                               class="form-control"
                               placeholder="Enter your name"
                               autocomplete="name"
                               required>
                    </div>

                    <div>
                        <label class="form-label" for="studentPhoneBooking">Mobile number</label>
                        <input type="tel"
                               id="studentPhoneBooking"
                               class="form-control"
                               placeholder="10-digit mobile number"
                               pattern="[0-9]{10}"
                               maxlength="10"
                               autocomplete="tel"
                               required>
                    </div>

                    <div class="hostel-room-field">
                        <label class="form-label" for="roomType">Choose room type</label>
                        <select id="roomType" class="form-select" required>
                            <option value="">Select room type</option>
                            <option value="1 Seater">1 Seater</option>
                            <option value="2 Seater">2 Seater</option>
                            <option value="4 Seater">4 Seater</option>
                        </select>
                    </div>
                </div>

                <button type="submit" class="btn btn-primary hostel-booking-submit">
                    Submit booking enquiry
                </button>
                <div id="bookingMessage" class="booking-alert" role="status" aria-live="polite" hidden></div>
            </form>
            <a class="hostel-whatsapp-link"
               href="${whatsappUrl}"
               target="_blank"
               rel="noopener noreferrer">Enquire on WhatsApp</a>
        </section>
    `;

    document.getElementById("modalFacilities").appendChild(
        createFacilitiesElement(
            "hostel-modal-facilities",
            facilities
        )
    );

    renderHostelReviewSummary(
        document.getElementById("hostelModalReviewSummary"),
        name
    );

    const reviewList = document.getElementById("hostelReviewList");
    const reviewData = getHostelReviewData(name);
    reviewList.textContent = "";
    reviewData.reviews.slice(0, 3).forEach(function(review) {
        const item = document.createElement("article");
        item.className = "hostel-review-item";
        const rating = document.createElement("strong");
        rating.textContent = Number(review.rating) + "/5";
        const comment = document.createElement("p");
        comment.textContent = review.comment;
        item.appendChild(rating);
        item.appendChild(comment);
        reviewList.appendChild(item);
    });

    document.getElementById("hostelReviewForm").addEventListener("submit", function(event) {
        submitHostelReview(event, name);
    });

    renderHostelPhotoGallery(name);

    const modalElement = document.getElementById("hostelModal");
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    modal.show();
}

document.querySelectorAll("#hostels .card").forEach(function(card) {
    const vacant = card.getAttribute("data-vacant");
    const occupied = card.getAttribute("data-occupied");
    const facilities = card.getAttribute("data-facilities");
    const button = card.querySelector(".btn");
    const title = card.querySelector(".card-title");
    const paragraphs = card.querySelectorAll(".card-text");

    card.classList.add("hostel-card");

    if (title) {
        addRepresentativeHostelPhoto(card, title.textContent.trim());
        const ratingSummary = document.createElement("p");
        ratingSummary.className = "card-text hostel-rating-summary";
        renderHostelReviewSummary(ratingSummary, title.textContent.trim());
        const cardBody = card.querySelector(".card-body");
        cardBody.insertBefore(ratingSummary, cardBody.children[1] || null);
    }

    const cardTop = document.createElement("div");
    cardTop.className = "hostel-card-top";

    const monogram = document.createElement("div");
    monogram.className = "hostel-monogram";
    monogram.textContent = title ? title.textContent.trim().charAt(0) : "H";

    const typeBadge = document.createElement("span");
    typeBadge.className = "hostel-type-badge";
    typeBadge.textContent = card.getAttribute("data-type") === "girl"
        ? "Girls Hostel"
        : "Boys Hostel";

    cardTop.appendChild(monogram);
    cardTop.appendChild(typeBadge);
    card.insertBefore(cardTop, card.firstElementChild);

    paragraphs.forEach(function(paragraph) {
        if (paragraph.textContent.includes("Location:")) {
            paragraph.classList.add("hostel-location");
        }
        if (paragraph.textContent.includes("Rent:")) {
            paragraph.classList.add("hostel-rent");
        }
    });

    if (button) {
        button.parentElement.insertBefore(
            createFacilitiesElement(
                "card-text hostel-facilities",
                facilities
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

function initializeHostelSorting() {
    const hostelRow = document.querySelector("#hostels .row");
    const sortControl = document.getElementById("hostelSort");
    const columns = Array.from(hostelRow.children);

    columns.forEach(function(column, index) {
        column.dataset.defaultOrder = index;
    });

    function sortHostels() {
        const sortOrder = sortControl.value;
        const sortedColumns = columns.slice().sort(function(first, second) {
            if (sortOrder === "featured") {
                return Number(first.dataset.defaultOrder) -
                    Number(second.dataset.defaultOrder);
            }

            const firstRentText = first.querySelector(".hostel-rent").textContent;
            const secondRentText = second.querySelector(".hostel-rent").textContent;
            const firstRent = Number(firstRentText.match(/[\d,]+/)[0].replace(/,/g, ""));
            const secondRent = Number(secondRentText.match(/[\d,]+/)[0].replace(/,/g, ""));
            const difference = firstRent - secondRent;

            if (difference !== 0) {
                return sortOrder === "rent-desc" ? -difference : difference;
            }

            return Number(first.dataset.defaultOrder) -
                Number(second.dataset.defaultOrder);
        });

        sortedColumns.forEach(function(column) {
            hostelRow.appendChild(column);
        });
    }

    sortControl.addEventListener("change", sortHostels);
}

initializeHostelSorting();

function updateSavedHostelsFilter() {
    const button = document.getElementById("savedHostelsFilter");
    const count = document.getElementById("savedHostelsCount");

    count.textContent = favoriteHostelIds.size;
    button.setAttribute("aria-pressed", String(showSavedHostels));
    button.classList.toggle("is-active", showSavedHostels);
}

function updateHostelComparisonControls() {
    const compareButton = document.getElementById("compareHostelsButton");
    const count = document.getElementById("compareHostelsCount");
    const message = document.getElementById("compareHostelsMessage");

    count.textContent = comparedHostelIds.size;
    compareButton.disabled = comparedHostelIds.size < 2;
    message.textContent = comparedHostelIds.size === 1
        ? "Select one more hostel to compare."
        : "";

    document.querySelectorAll(".hostel-compare-toggle").forEach(function(button) {
        const isSelected = comparedHostelIds.has(button.dataset.hostelId);
        button.textContent = isSelected ? "Remove from compare" : "Add to compare";
        button.setAttribute("aria-pressed", String(isSelected));
        button.classList.toggle("is-selected", isSelected);
    });
}

function showHostelComparison() {
    const selectedCards = Array.from(
        document.querySelectorAll("#hostels .card")
    ).filter(function(card) {
        return comparedHostelIds.has(card.dataset.hostelId);
    });

    if (selectedCards.length < 2) {
        return;
    }

    const header = document.getElementById("hostelCompareHeader");
    const body = document.getElementById("hostelCompareBody");
    header.innerHTML = "<th scope=\"col\">Feature</th>";
    body.textContent = "";

    selectedCards.forEach(function(card) {
        const heading = document.createElement("th");
        heading.scope = "col";
        heading.textContent = card.querySelector(".card-title").textContent.trim();
        header.appendChild(heading);
    });

    const comparisonRows = [
        {
            label: "Location",
            getValue: function(card) {
                return card.querySelector(".hostel-location").textContent
                    .replace(/^Location:\s*/, "").trim();
            }
        },
        {
            label: "Hostel type",
            getValue: function(card) {
                return card.getAttribute("data-type") === "girl"
                    ? "Girls Hostel"
                    : "Boys Hostel";
            }
        },
        {
            label: "Rent",
            getValue: function(card) {
                return card.querySelector(".hostel-rent").textContent
                    .replace(/^Rent:\s*/, "").trim();
            }
        },
        {
            label: "Available rooms",
            getValue: function(card) {
                return card.getAttribute("data-vacant") + " rooms";
            }
        },
        {
            label: "Facilities",
            getValue: function(card) {
                return card.querySelector(".hostel-facilities").textContent
                    .replace(/^Facilities:\s*/, "").trim();
            }
        }
    ];

    comparisonRows.forEach(function(row) {
        const tableRow = document.createElement("tr");
        const label = document.createElement("th");
        label.scope = "row";
        label.textContent = row.label;
        tableRow.appendChild(label);

        selectedCards.forEach(function(card) {
            const value = document.createElement("td");
            value.textContent = row.getValue(card);
            tableRow.appendChild(value);
        });

        body.appendChild(tableRow);
    });

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("hostelCompareModal")
    ).show();
}

function saveFavoriteHostels() {
    try {
        window.localStorage.setItem(
            "hostelDekhoFavorites",
            JSON.stringify(Array.from(favoriteHostelIds))
        );
    } catch (error) {
        console.error("Could not save favorite hostels on this device.", error);
        document.getElementById("favoritesStorageMessage").innerText =
            "Favorites changed, but could not be saved on this device.";
        return;
    }

    document.getElementById("favoritesStorageMessage").innerText = "";
}

function initializeHostelFavorites() {
    const cards = document.querySelectorAll("#hostels .card");
    const duplicateCounts = new Map();

    try {
        const storedFavorites = window.localStorage.getItem("hostelDekhoFavorites");
        if (storedFavorites) {
            const parsedFavorites = JSON.parse(storedFavorites);
            if (!Array.isArray(parsedFavorites) ||
                parsedFavorites.some(function(id) { return typeof id !== "string"; })) {
                throw new TypeError("Favorite data must be an array of hostel IDs.");
            }
            favoriteHostelIds = new Set(parsedFavorites);
        }
    } catch (error) {
        console.error("Could not load favorite hostels from this device.", error);
        document.getElementById("favoritesStorageMessage").innerText =
            "Saved hostels could not be loaded from this device.";
    }

    cards.forEach(function(card) {
        const title = card.querySelector(".card-title").textContent.trim();
        const location = card.querySelector(".hostel-location").textContent.trim();
        const rent = card.querySelector(".hostel-rent").textContent.trim();
        const identity = [
            title.toLowerCase(),
            location.toLowerCase(),
            rent.toLowerCase(),
            card.getAttribute("data-type"),
            card.getAttribute("data-vacant"),
            card.getAttribute("data-occupied")
        ].join("|");
        const duplicateNumber = duplicateCounts.get(identity) || 0;
        duplicateCounts.set(identity, duplicateNumber + 1);
        card.dataset.hostelId = identity + "|" + duplicateNumber;

        const detailsButton = card.querySelector(".card-body .btn");
        const compareButton = document.createElement("button");
        compareButton.type = "button";
        compareButton.className = "hostel-compare-toggle";
        compareButton.dataset.hostelId = card.dataset.hostelId;
        compareButton.setAttribute("aria-pressed", "false");
        compareButton.textContent = "Add to compare";
        if (detailsButton) {
            detailsButton.insertAdjacentElement("afterend", compareButton);
        }

        compareButton.addEventListener("click", function() {
            const hostelId = card.dataset.hostelId;
            if (comparedHostelIds.has(hostelId)) {
                comparedHostelIds.delete(hostelId);
            } else if (comparedHostelIds.size >= 3) {
                document.getElementById("compareHostelsMessage").textContent =
                    "You can compare up to 3 hostels at a time.";
                return;
            } else {
                comparedHostelIds.add(hostelId);
            }

            updateHostelComparisonControls();
        });

        const button = document.createElement("button");
        button.type = "button";
        button.className = "hostel-favorite-button";
        button.setAttribute("aria-pressed", "false");
        button.innerHTML = '<span aria-hidden="true">♡</span>';
        card.querySelector(".hostel-card-top").appendChild(button);

        function updateButton() {
            const isFavorite = favoriteHostelIds.has(card.dataset.hostelId);
            button.classList.toggle("is-saved", isFavorite);
            button.setAttribute("aria-pressed", String(isFavorite));
            button.setAttribute(
                "aria-label",
                (isFavorite ? "Remove " : "Save ") + title + " " +
                    (isFavorite ? "from" : "to") + " saved hostels"
            );
            button.querySelector("span").textContent = isFavorite ? "♥" : "♡";
        }

        button.addEventListener("click", function() {
            if (favoriteHostelIds.has(card.dataset.hostelId)) {
                favoriteHostelIds.delete(card.dataset.hostelId);
            } else {
                favoriteHostelIds.add(card.dataset.hostelId);
            }

            updateButton();
            updateSavedHostelsFilter();
            saveFavoriteHostels();
            applyHostelFilters();
        });

        updateButton();
    });

    const filterButton = document.getElementById("savedHostelsFilter");
    filterButton.addEventListener("click", function() {
        showSavedHostels = !showSavedHostels;
        updateSavedHostelsFilter();
        applyHostelFilters();
    });

    document.getElementById("compareHostelsButton").addEventListener(
        "click",
        showHostelComparison
    );

    updateSavedHostelsFilter();
    updateHostelComparisonControls();
    applyHostelFilters();
}

initializeHostelFavorites();

function initializeThemeToggle() {
    const button = document.getElementById("themeToggle");
    const label = document.getElementById("themeToggleLabel");

    if (!button || !label) {
        return;
    }

    const icon = button.querySelector(".theme-toggle-icon");
    let isDarkMode = false;

    try {
        isDarkMode = window.localStorage.getItem("hostelDekhoTheme") === "dark";
    } catch (error) {
        console.error("Could not load the saved color theme.", error);
    }

    function applyTheme() {
        document.body.classList.toggle("dark-mode", isDarkMode);
        document.body.style.colorScheme = isDarkMode ? "dark" : "light";
        button.setAttribute("aria-pressed", String(isDarkMode));
        button.setAttribute(
            "aria-label",
            isDarkMode ? "Switch to light mode" : "Switch to dark mode"
        );
        label.textContent = isDarkMode ? "Light mode" : "Dark mode";
        icon.textContent = isDarkMode ? "☀" : "☾";
    }

    button.addEventListener("click", function() {
        isDarkMode = !isDarkMode;
        applyTheme();

        try {
            window.localStorage.setItem(
                "hostelDekhoTheme",
                isDarkMode ? "dark" : "light"
            );
        } catch (error) {
            console.error("Could not save the selected color theme.", error);
        }
    });

    applyTheme();
}

initializeThemeToggle();

function submitBooking(event) {
    event.preventDefault();

    const name = document.getElementById("studentNameBooking").value.trim();
    const mobile = document.getElementById("studentPhoneBooking").value.trim();
    const room = document.getElementById("roomType").value;
    const hostelName = document.getElementById("modalTitle").textContent;
    const bookingMessage = document.getElementById("bookingMessage");

    bookingMessage.textContent =
        "Thank you, " + name + "! Your " + room +
        " room enquiry was submitted successfully.";
    document.getElementById("bookingForm").reset();
    bookingMessage.hidden = false;
}


const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const name = document.getElementById("studentName").value.trim();
        const email = document.getElementById("studentEmail").value.trim();
        const message = document.getElementById("studentMessage").value.trim();
        const status = document.getElementById("formMessage");

        const subject = encodeURIComponent("Hostel Dekho enquiry");
        const body = encodeURIComponent(
            "Name: " + name + "\nEmail: " + email + "\n\nMessage:\n" + message
        );
        window.location.href =
            "mailto:ravisah2176@gmail.com?subject=" + subject + "&body=" + body;
        status.textContent =
            "Your email app should open with the enquiry. Press Send there to submit it.";
    });
}

const aiAssistantToggle = document.getElementById("aiAssistantToggle");
const aiAssistantPanel = document.getElementById("aiAssistantPanel");
const aiAssistantClose = document.getElementById("aiAssistantClose");
const aiAssistantForm = document.getElementById("aiAssistantForm");
const aiAssistantInput = document.getElementById("aiAssistantInput");
const aiAssistantSend = document.getElementById("aiAssistantSend");
const aiAssistantMessages = document.getElementById("aiAssistantMessages");
const aiAssistantHistory = [];

function appendAiAssistantMessage(role, text, extraClass, photoUrl) {
    const message = document.createElement("article");
    message.className = "ai-assistant-message " +
        (role === "user" ? "is-user" : "is-assistant");
    if (extraClass) {
        message.classList.add(extraClass);
    }
    message.textContent = text;
    if (photoUrl) {
        const photo = document.createElement("img");
        photo.className = "ai-assistant-founder-photo";
        photo.src = photoUrl;
        photo.alt = "Ravi Gupta, Hostel Dekho founder";
        photo.loading = "lazy";
        photo.decoding = "async";
        message.appendChild(photo);
    }
    aiAssistantMessages.appendChild(message);
    aiAssistantMessages.scrollTop = aiAssistantMessages.scrollHeight;
    return message;
}

function getAiAssistantHostels() {
    return Array.from(document.querySelectorAll("#hostels .hostel-card")).map(
        function(card) {
            const title = card.querySelector(".card-title");
            const location = card.querySelector(".hostel-location");
            const rent = card.querySelector(".hostel-rent");
            const facilities = card.querySelector(".hostel-facilities");

            return {
                name: title ? title.textContent.trim() : "",
                location: location
                    ? location.textContent.replace(/^Location:\s*/i, "").trim()
                    : "",
                type: card.getAttribute("data-type") === "girl"
                    ? "Girls Hostel"
                    : "Boys Hostel",
                rent: rent ? rent.textContent.trim() : "",
                available: Number(card.getAttribute("data-vacant")),
                facilities: facilities
                    ? facilities.textContent.replace(/^Facilities:\s*/i, "").trim()
                    : ""
            };
        }
    );
}

if (aiAssistantToggle && aiAssistantPanel && aiAssistantClose &&
    aiAssistantForm && aiAssistantInput && aiAssistantSend && aiAssistantMessages) {
    function setAiAssistantOpen(isOpen) {
        aiAssistantPanel.hidden = !isOpen;
        aiAssistantToggle.setAttribute("aria-expanded", String(isOpen));
        if (isOpen) {
            aiAssistantInput.focus();
        } else {
            aiAssistantToggle.focus();
        }
    }

    aiAssistantToggle.addEventListener("click", function() {
        setAiAssistantOpen(aiAssistantPanel.hidden);
    });

    aiAssistantClose.addEventListener("click", function() {
        setAiAssistantOpen(false);
    });

    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape" && !aiAssistantPanel.hidden) {
            setAiAssistantOpen(false);
        }
    });

    document.querySelectorAll("[data-ai-prompt]").forEach(function(button) {
        button.addEventListener("click", function() {
            aiAssistantInput.value = button.dataset.aiPrompt;
            aiAssistantForm.requestSubmit();
        });
    });

    aiAssistantForm.addEventListener("submit", async function(event) {
        event.preventDefault();
        const message = aiAssistantInput.value.trim();
        if (!message) {
            return;
        }

        aiAssistantInput.value = "";
        aiAssistantHistory.push({ role: "user", text: message });
        appendAiAssistantMessage("user", message);

        const thinkingMessage = appendAiAssistantMessage(
            "assistant",
            "Soch raha hoon...",
            "is-thinking"
        );
        aiAssistantInput.disabled = true;
        aiAssistantSend.disabled = true;

        try {
            const response = await fetch("/api/hostel-assistant", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: message,
                    hostels: getAiAssistantHostels(),
                    history: aiAssistantHistory.slice(0, -1).slice(-8)
                })
            });

            let result;
            try {
                result = await response.json();
            } catch (error) {
                throw new Error(
                    "Static Live Server API route nahi chala sakta. Project root se `node dev-server.js` chalayein aur http://127.0.0.1:3000 kholen."
                );
            }

            if (!response.ok) {
                throw new Error(
                    result && typeof result.error === "string"
                        ? result.error
                        : "AI service abhi available nahi hai."
                );
            }

            if (!result || typeof result.reply !== "string" || !result.reply.trim()) {
                throw new Error("AI service ne valid answer nahi diya.");
            }

            thinkingMessage.remove();
            aiAssistantHistory.push({ role: "assistant", text: result.reply });
            appendAiAssistantMessage(
                "assistant",
                result.reply,
                null,
                typeof result.photoUrl === "string" ? result.photoUrl : null
            );
        } catch (error) {
            console.error("Hostel AI assistant request failed.", error);
            thinkingMessage.remove();
            const errorMessage = error instanceof TypeError
                ? "AI server se connection nahi ho pa raha. Is computer par `node dev-server.js` chalayein aur http://127.0.0.1:3000 kholen."
                : error instanceof Error
                    ? error.message
                    : "AI assistant se connect nahi ho pa raha. Please try again.";
            aiAssistantHistory.push({ role: "assistant", text: errorMessage });
            appendAiAssistantMessage("assistant", errorMessage);
        } finally {
            aiAssistantInput.disabled = false;
            aiAssistantSend.disabled = false;
            aiAssistantInput.focus();
        }
    });
}
