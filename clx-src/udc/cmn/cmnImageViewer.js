/************************************************
 * comImageViewer.js
 * Created at 2022. 6. 9. 오전 10:39:52.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return "";
};

/**
 * 화면에 미리보기될 이미지 파일을 추가합니다. 전체 파일중 이미지 파일만 뷰어에 등록됩니다.
 * @param {File[]} paFile 단일파일 또는 다중파일(배열) 
 * @param {boolean} clickYN? 클릭이벤트 적용 여부 (default : true)
 */
function addViewImage(paFile, clickYN) {
    
    if (ValueUtil.isNull(paFile)) return;
    if (clickYN == undefined)
        clickYN = true;
    
    var vcGrpFlow = app.getContainer();
    var vsImageSize = app.getAppProperty("viewImageSize") + "px";
    
    var voConst = {
        width: vsImageSize,
        height: vsImageSize
    }
    
    if (!(paFile instanceof Array)) {
        paFile = [paFile];
    }
    
    var vaImageCtrl = [];
    
    paFile.forEach(function(file, idx) {
        console.log(file.constructor.name);
        if (file.constructor.name == "File") { // 추가한 파일의 경우
            if (file.type.split("/")[0] == "image") {
                var imgFile = file;
                var vcChildImg = new cpr.controls.Image("image" + idx);
                vcChildImg.style.css("cursor", "pointer");
                vcChildImg.name = file.name;
                vaImageCtrl.push(vcChildImg);
                
                vcGrpFlow.addChild(vcChildImg, voConst);
                
                var reader = new FileReader();
                reader.onload = function(e) {
                    vcChildImg.src = e.target.result;
                }
                reader.readAsDataURL(imgFile);
                
            }
        } else if (file.constructor.name == "UploadedFile" || file.constructor.name == "i") { // 업로드 파일인 경우
            if (file.type.toUpperCase() == "JPG" || file.type.toUpperCase() == "JPEG" || file.type.toUpperCase() == "GIF" || file.type.toUpperCase() == "PNG") {
                
                // 업로드 파일인 경우            
                var filePath = file.getProperty("filePath");
                var vcChildImg = new cpr.controls.Image("image" + idx);
                vcChildImg.src = filePath;
                vcChildImg.style.css("cursor", "pointer");
                vaImageCtrl.push(vcChildImg);
                
                vcGrpFlow.addChild(vcChildImg, voConst);
            }
        }
    });
    
    vaImageCtrl.forEach(function(imageCtrl) {
        imageCtrl.userData("imageArr", vaImageCtrl);
        if (clickYN)
            imageCtrl.addEventListener("click", clickImage);
    });
}
exports.addViewImage = addViewImage;

function clickImage( /* cpr.events.CMouseEvent */ e) {
    /**@type cpr.controls.Image*/
    var vcImage = e.control;
    var vaImage = vcImage.userData("imageArr");
    
    /* 이미지 뷰어 상세 UDC 생성  */
    var udcImageViewer = new udc.cmn.cmnImageViewerDetail("udcImageViewer");
    udcImageViewer.setAppProperty("imagesArr", vaImage);
    udcImageViewer.setAppProperty("clickImageId", vcImage.id);
    
    app.getRootAppInstance().floatControl(udcImageViewer, {
        top: "0px",
        bottom: "0px",
        left: "0px",
        right: "0px"
    });
}

/**
 * 화면에 미리보기된 이미지 파일을 제거합니다.
 * @param {File[]} paFile 단일파일 또는 다중파일(배열) 
 */
function removeViewImage(paFile) {
    
    var vcGrpFlow = app.getContainer();
    
    if (!(paFile instanceof Array)) {
        paFile = [paFile];
    }
    
    paFile.forEach(function(file) {
        
        if (file.type.split("/")[0] == "image") {
            vcGrpFlow.getChildren().forEach(function(imgCtrl) {
                var fileNm = imgCtrl.name;
                if (file.name === fileNm) {
                    vcGrpFlow.removeChild(imgCtrl, true);
                }
            });
        }
    });
}
exports.removeViewImage = removeViewImage;

/**
 * 화면에 미리보기된 전체 이미지 파일을 제거합니다.
 * @param {File[]} paFile 단일파일 또는 다중파일(배열) 
 */
function removeAllViewImage() {
    
    var vcGrpFlow = app.getContainer();
    vcGrpFlow.removeAllChildren();
}
exports.removeAllViewImage = removeAllViewImage;