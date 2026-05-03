/************************************************
 * cmnAutoHeightTextArea.js
 * Created at 2022. 01. 06. 오후 3:11:57.
 *
 * @author You Minsang
 ************************************************/

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return "";
};

/**
 * 아웃풋과 텍스트에어리어의 시각화 조절
 * @param {any} pbVisible 아웃풋 컨트롤 표시 여부
 */
exports.visibleOutput = function(pbVisible) {
    var vcTxa = app.lookup("txa");
    var vcOpt = app.lookup("opt");
    
    if (pbVisible) {
        vcOpt.style.css({
            "visibility": "visible"
        });
    } else {
        vcOpt.style.css({
            "visibility": "hidden"
        });
    }
    vcTxa.visible = !pbVisible;
}

/*
 * 텍스트 에리어에서 input 이벤트 발생 시 호출.
 * 입력상자에 보여주는 텍스트가 키보드로부터 입력되어 변경되었을때 발생하는 이벤트.
 */
function onTxaInput( /* cpr.events.CKeyboardEvent */ e) {
    /** 
     * @type cpr.controls.TextArea
     */
    var txa = e.control;
    
    var vsText = txa.displayText;
    updateTxa(vsText);
}

/**
 * 텍스트 에리어 영역을 update 합니다.
 * @param {String} psText 텍스트
 */
function updateTxa(psText) {
    var replacedText;
    
    if (psText == null) {
        psText = "";
    }
    var replacedText = psText.replace(/\r\n$|\n$/g, "\r\n&nbsp;&nbsp;");
    
    app.lookup("opt").value = replacedText;
    //cpr.core.DeferredUpdateManager.INSTANCE.update();
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit( /* cpr.events.CEvent */ e) {
    
    var vcTxa = app.lookup("txa");
    
    var out = new cpr.controls.Output("opt");
    out.value = vcTxa.value;
    out.style.addClass("autoheight-textarea");
    out.style.addClass("cl-textarea");
    out.style.css({
        "visibility": "hidden"
    });
    app.getContainer().insertChild(0, out, {
        colIndex: 0,
        rowIndex: 0,
        colSpan: 1,
        rowSpan: 1
    });
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw( /* cpr.events.CUIEvent */ e) {
    var host = app.getHost();
    
    var vsText = app.getAppProperty("value");
    updateTxa(vsText);
    
    var hostContainer = app.getHost().getParent();
    var constraint = hostContainer.getConstraint(host);
    if (constraint["autoSize"] == "height") {
        app.getContainer().getLayout().setColumns([constraint.width]);
    }
    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    var host = app.getHost();
    var vcTxa = app.lookup("txa");
    
    if (!ValueUtil.isNull(host.fieldLabel)) {
        vcTxa.fieldLabel = host.fieldLabel;
    }
    
    if (e.property == "required") {
        if (e.newValue) {
            vcTxa.userAttr("required", "Y");
        } else {
            vcTxa.userAttr("required", "");
        }
    } else if (e.property == "maxLength") {
        vcTxa.maxLength = Number(e.newValue);
    }
}