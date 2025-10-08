const uploadBtn = document.querySelector(".decorImgupContent input")
const imagePreviewBox = document.querySelector(".decorMainImgup")
const imagePreviewBoxExCon = document.querySelector(".decorImgupContent")
const itemImagesWrapper = document.querySelector(".decorImgSel")
const itemImages = document.querySelectorAll(".decorImgSelSingle")
const submitBtn = document.querySelector(".submitBtn")
const loadingScreen = document.querySelector(".loadingScreen")
const downloadModalWrap = document.querySelector(".downloadModalWrap")
const imgCloseBtn = document.querySelector(".modalTop button")
const imgDownloadBtn = document.querySelector(".modalAct button")

const imageCanvas = document.querySelector(".decorMainImgup canvas")
const ctx = imageCanvas.getContext("2d")







const canvas = new fabric.Canvas(imageCanvas, {
    preserveObjectStacking: true
});


const container = document.querySelector(".decorMainImgup")
canvas.setWidth(container.clientWidth)
canvas.setHeight(container.clientHeight)


canvas.wrapperEl.style.display = "none"

uploadBtn.addEventListener("change", (e) => {
    const file = e.target.files[0]
    if (!file) return

    const imgUrl = URL.createObjectURL(file)

    itemImagesWrapper.style.display = "block"

    fabric.Image.fromURL(imgUrl, (img) => {

        imagePreviewBoxExCon.style.display = "none"
        canvas.wrapperEl.style.display = "block"


        const displayWidth = canvas.getWidth()
        const displayHeight = canvas.getHeight()

        const ratio_w = displayWidth / img.width
        const ratio_h = displayHeight / img.height
        const scale = Math.min(ratio_w, ratio_h)

        img.set({
            left: (displayWidth - img.width * scale) / 2,
            top: (displayHeight - img.height * scale) / 2,
            scaleX: scale,
            scaleY: scale,
            selectable: true,
            hasControls: true,
            lockRotation: false,
        })

        canvas.clear()
        canvas.add(img)
        canvas.sendToBack(img)

        URL.revokeObjectURL(imgUrl)
    })
})







const checkActiveItems = () => {
    const anyActive = document.querySelector(".decorImgSelSingle.active");
    submitBtn.style.display = anyActive ? "block" : "none";
    console.log(anyActive);

};





const addedObjects = new Map();

itemImages.forEach((item, i) => {
    item.addEventListener("click", () => {
        const itemImg = item.querySelector("img.decorItemImg");
        if (!itemImg) return;

        const imgSrc = itemImg.src;


        if (item.classList.contains("active")) {
            item.classList.remove("active");


            const fabricObj = addedObjects.get(item);
            if (fabricObj) {
                canvas.remove(fabricObj);
                addedObjects.delete(item);
            }


            const overlay = item.querySelector(".decorImgSelSingleOverlay");
            if (overlay) item.removeChild(overlay);

        } else {

            const itemOverlayElement = document.createElement("div");
            itemOverlayElement.className = "decorImgSelSingleOverlay";
            const img = document.createElement("img");
            img.src = "/images/minus-sign.png";
            img.alt = "";
            itemOverlayElement.appendChild(img);
            item.appendChild(itemOverlayElement);
            item.classList.add("active");


            fabric.Image.fromURL(imgSrc, (img) => {
                img.set({
                    left: 50,
                    top: 50,
                    scaleX: 0.5,
                    scaleY: 0.5,
                    hasControls: true,
                    selectable: true
                });
                canvas.add(img);
                canvas.setActiveObject(img);


                addedObjects.set(item, img);
            });
        }

        checkActiveItems();
    });
});





// submitBtn.addEventListener("click", () => {
//     if (!canvas.getObjects().length) {
//         alert("No image to export!");
//         return;
//     }


//     const dataURL = canvas.toDataURL({
//         format: "png",
//         quality: 1.0
//     });


//     const link = document.createElement("a");
//     link.href = dataURL;
//     link.download = "decorated-image.png"; // file name
//     link.click();
// });



// submitBtn.addEventListener("click", async () => {
//     if (!canvas.getObjects().length) {
//         alert("No image to export!");
//         return;
//     }

//     // submitBtn.textContent = "Processing...";
//     submitBtn.disabled = true;
//     loadingScreen.style.display = "flex"

//     try {

//         const dataURL = canvas.toDataURL("image/png");
//         const base64Image = dataURL.split(",")[1];


//         const apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:example-api-key";


//         const promptText = "Enhance this image and make it look more professional and realistic.";


//         const response = await fetch(apiUrl, {
//             method: "POST",
//             headers: {
//                 "Content-Type": "application/json",
//             },
//             body: JSON.stringify({
//                 contents: [
//                     {
//                         parts: [
//                             { text: promptText },
//                             {
//                                 inline_data: {
//                                     mime_type: "image/png",
//                                     data: base64Image
//                                 }
//                             }
//                         ]
//                     }
//                 ]
//             })
//         });

//         const result = await response.json();
//         console.log("Ai result:", result);


//         const part = result?.candidates?.[0]?.content?.parts?.find(p => p.inline_data);
//         if (part && part.inline_data?.data) {
//             const aiImage = `data:${part.inline_data.mime_type};base64,${part.inline_data.data}`;


//             fabric.Image.fromURL(aiImage, (img) => {
//                 canvas.clear();
//                 canvas.add(img);
//                 canvas.renderAll();
//             });

//             alert("AI-enhanced image generated successfully!");

//             downloadModalWrap.style.display = "block"
//             downloadModalWrap.querySelector(".modalConImg img").src = aiImage;
//         } else {
//             console.warn("No image returned from Server:", result);
//             alert("Server did not return an image.");
//         }

//     } catch (error) {
//         console.error("Error calling Image API:", error);
//         alert("Failed to process image with Ai.");
//     } finally {
//         submitBtn.disabled = false;
//         loadingScreen.style.display = "none"
//     }
// });





submitBtn.addEventListener("click", async () => {
    if (!canvas.getObjects().length) {
        alert("No image to export!");
        return;
    }

    submitBtn.disabled = true;
    loadingScreen.style.display = "flex";

    try {
        const dataURL = canvas.toDataURL("image/png");
        const base64Image = dataURL.split(",")[1];

        const apiUrl = "https://social-dorolisa-customcode-40430c65.koyeb.app/api/generate";

        const prompt = "Enhance this image and make it look more professional and realistic. Maybe add missing shadows or lighting to the missing elements. No text response, only image.";

        const response = await fetch(apiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                base64Image,
                prompt,
            }),
        });

        const result = await response.json();

        if (result.imageBase64) {
            const aiImage = `data:image/png;base64,${result.imageBase64}`;

            // fabric.Image.fromURL(aiImage, (img) => {
            //     canvas.clear();
            //     canvas.add(img);
            //     canvas.renderAll();
            // });

            // alert("AI-enhanced image generated successfully!");

            downloadModalWrap.style.display = "block";
            downloadModalWrap.querySelector(".modalConImg img").src = aiImage;

        } else {
            console.warn("No image returned from server:", result);
            alert(result.error || "Server did not return an image. Please try again later!");
        }

    } catch (error) {
        console.error("Error calling backend:", error);
        alert("Failed to process image with AI.");
    } finally {
        submitBtn.disabled = false;
        loadingScreen.style.display = "none";
    }
});





imgCloseBtn.addEventListener("click", () => {
    downloadModalWrap.style.display = "none"
})


imgDownloadBtn.addEventListener("click", () => {
    const imageElement = downloadModalWrap.querySelector(".modalConImg img");
    const imageSrc = imageElement.src;

    if (!imageSrc) {
        alert("No image to download!");
        return;
    }

    const link = document.createElement("a");
    link.href = imageSrc;
    link.download = "enhanced-image.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});
