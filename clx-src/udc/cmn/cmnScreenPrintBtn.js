/************************************************
 * cmnScreenPrintBtn.js
 * Created at 2022. 3. 17. 오전 11:13:32.
 *
 * @author You Minsang
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbLoaded = false;
var mcContent = null;
var msTitle = null;
//=================================================================================
// [Function]
//================================================================================= 

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return "";
};

function captureControlImage(control) {
    
    return new Promise(function(resolve, reject) {
        
        // 타이틀 구성
        msTitle = app.getAppProperty("fileTitle");
        
        if (ValueUtil.isNull(msTitle)) {
            var host = app.getHostAppInstance();
            
            if (util.Dialog.isPopup(host)) {
                msTitle = host.getHost().headerTitle + "_" + moment().format('YYYYMMDD');
            } else {
                var appHeader = host.getContainer().getAllRecursiveChildren().find(function(child) {
                    if (child.type == "udc.com.appHeader") return true;
                });
                if (appHeader) msTitle = appHeader.title + "_" + moment().format('YYYYMMDD');
            }
        }
        
        // DOM을 식별하기 위해 임시로 html 속성 부여.
        control.htmlAttr("capture-target", "true");
        
        // 자동높이 텍스트에어리어 컴포넌트 아웃풋 노출
        var vaAutoHeightTextArea = [];
        app.getHostAppInstance().getContainer().getAllRecursiveChildren().find(function( /* udc.cmn.cmnAutoHeightTextArea */ child) {
            if (child.type == "udc.cmn.cmnAutoHeightTextArea") {
                vaAutoHeightTextArea.push(child);
                child.visibleOutput(true)
            }
        });
        
        // 임시 부여된 속성이 랜더링 된 이후에 실행.
        cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
            // 임시 부여 속성을 이용하여 DOM을 찾음.
            var targetDOM = document.querySelector("[data-usr-capture-target=\"true\"] .cl-layout-content");
            targetDOM.style.height = targetDOM.scrollHeight + "px";
            
            // 임시로 부여한 속성 제거.
            control.removeHtmlAttr("capture-target");
            
            // 자동높이 텍스트에어리어 컴포넌트 원복
            vaAutoHeightTextArea.forEach(function(each) {
                each.visibleOutput(false);
            });
            
            // 돔 상태를 이용해 이미지 렌더링
            html2canvas(
                targetDOM, {
                    logging: false
                }
            ).then(function( /* HTMLCanvasElement */ canvas) {
                
                var vsPopId = "app/com/etc/windowPrintDialog";
                var voParam = {
                    "CANVAS": canvas.toDataURL(),
                    "TITLE": msTitle
                }
                
                util.Dialog.windowOpen(app, vsPopId, voParam,
                    1000, 600, null, null, true, true);
            });
        });
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit( /* cpr.events.CEvent */ e) {
    
    var scripts = document.head.querySelectorAll("script");
    for (var idx = 0; idx < scripts.length; idx++) {
        var item = scripts.item(idx);
        if (item.src.indexOf("html2canvas") != -1) {
            mbLoaded = true;
            break;
        }
    }
    
    if (mbLoaded) {
        return;
    }
    
    cpr.core.ResourceLoader.loadScript("thirdparty/html2canvas/html2canvas.min.js").then(function(input) {
        mbLoaded = true;
    });
}

/*
 * "화면출력" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    var hostApp = app.getHostAppInstance();
    var vsPrintContents = app.getAppProperty("printContents");
    var vsEtcPrintGrpId = app.getAppProperty("etcPrintGrpId"); //특정요소 출력 그룹의 ID
    
    if (vsEtcPrintGrpId) {
        mcContent = app.getHostAppInstance().lookup(vsEtcPrintGrpId);
    } else {
        if (vsPrintContents == "grpData") {
            //출력할 화면의 grpData 안의 내용만 캡처
            mcContent = hostApp.lookup("grpData");
        } else if (vsPrintContents == "contents") {
            //메뉴를 뺀 전체 화면 캡처
            mcContent = hostApp.getContainer();
        } else if (vsPrintContents == "main") {
            //화면 전체 캡처
            mcContent = app.getRootAppInstance().getContainer();
        }
    }
    
    if (mcContent) {
        captureControlImage(mcContent);
        captureControlImage(mcContent);
    }
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
}