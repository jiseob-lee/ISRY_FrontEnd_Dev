/************************************************
 * cmnCodeView.js
 * Created at 2022. 4. 4. 오후 04:02:34.
 *
 * @author You Minsang
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================

var util = createCommonUtil();
//=================================================================================
// [Function]
//=================================================================================	

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 코드를 작성해야 합니다.    
    return app.getAppProperty("value");
};

function _search(e) {
    var event = new cpr.events.CAppEvent("search");
    app.dispatchEvent(event);
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    // 기본이벤트 생성
    var vcSipb = app.lookup("sipb");
   
    vcSipb.addEventListener("search", function(e) {        
        _search();
    });
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    
    var voHost = app.getHost();
    var vcSipb = app.lookup("sipb");
    
    if (e.property == "preventInput") {
        vcSipb.removeAllEventListeners();
        
        if (e.newValue) {
            vcSipb.style.css("cursor", "pointer");
            vcSipb.preventInput = e.newValue;
            vcSipb.addEventListener("click", function(e) {               
                _search();
            });
        } else {
            vcSipb.style.css("cursor", "default");
            vcSipb.preventInput = e.newValue;
            vcSipb.addEventListener("search", function(e) {                
                _search();
            });
        }
        
    } else if (e.property == "showClearButton") {
        
        if (e.newValue) {
            vcSipb.hideClearButton = false;
        } else {
            vcSipb.hideClearButton = true;
        }
        
    } else if (e.property == "required") {
        if (e.newValue) {
            vcSipb.userAttr("required", "Y");
        } else {
            vcSipb.userAttr("required", "");
        }
    } else if (e.property == "value") {
        vcSipb.value = e.newValue;
    }
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(e) {
    var group = e.control;
    
    var voHost = app.getHost();
    var voCont = app.getContainer();
    var vcSipb = app.lookup("sipb");
    
    if (!ValueUtil.isNull(voHost.fieldLabel)) {
        vcSipb.fieldLabel = voHost.fieldLabel;
    }
}

