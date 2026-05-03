/************************************************
 * cmnCityCounty.js
 * Created at 2023. 1. 6. 오전 10:19:58.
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

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        
        if (pbSuccess) {
            
            if (ValueUtil.isNull(app.getAppProperty("ctpvCd"))) {
                app.lookup("cmbLcgovse").value = app.getAppProperty("ctpvCd");
            }
        }
        
    }, null, null, true);
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(e) {
    var group = e.control;
    
    var voHost = app.getHost();
    var vbReadOnly = voHost.readOnly;
    var vbRequired = app.getAppProperty("required");
    var voGrpLot = app.getContainer().getLayout();
    var vsCtpvCd = app.getAppProperty("ctpvCd");
    var vsSggCd = app.getAppProperty("sggCd");
    
    if (!ValueUtil.isNull(vsSggCd)) {
        app.lookup("rdbLcgovSe").selectItemByValue("2");
    }
    
    if (vbRequired) {
        if (!ValueUtil.isNull(vsSggCd)) {            
            app.lookup("sipbLcgovSe").userAttr("required", "Y");
        } else {
            app.lookup("cmbLcgovse").userAttr("required", "Y");
        }
    } else {
        app.lookup("sipbLcgovSe").userAttr("required", "");
        app.lookup("cmbLcgovse").userAttr("required", "");       
    }
}

/**
 * 시도/시군구 선택에 따라 해당입력 컨트롤을 포커스합니다.
 */
exports.setFocus = function() {
    var vcRdb = app.lookup("rdbLcgovSe");
    var vcRdbVal = vcRdb.value;
    
    if (vcRdbVal == "1") {
        app.lookup("cmbLcgovse").focus();
    } else {
        app.lookup("sipbLcgovSe").focus();
    }
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbLcgovSeSelectionChange(e) {
    var rdbLcgovSe = e.control;
    var vsCtpvDivVal = rdbLcgovSe.value;
    
    if (vsCtpvDivVal == "1") {
        app.getContainer().getLayout().setColumnVisible(1, true);
        app.getContainer().getLayout().setColumnVisible(2, false);
        
        app.setAppProperty("sggCd", "");
        app.setAppProperty("sggNm", "");
    } else {
        app.getContainer().getLayout().setColumnVisible(1, false);
        app.getContainer().getLayout().setColumnVisible(2, true);
        
        app.setAppProperty("ctpvCd", "");
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipbLcgovSeClick(e) {
    var sipbLcgovSe = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/SiGunGu", "시군구 팝업", 940, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            var ctpvSggNm = voReturnVal.getValue("CTPV_NM") + " " + voReturnVal.getValue("SGG_NM"); //시도 시군구명
            
            app.setAppProperty("sggCd", voReturnVal.getValue("SGG_CD")); //시군구코드
            app.setAppProperty("sggNm", ctpvSggNm); //시군구 명
            
            app.lookup("sipbLcgovSe").redraw();
        }
    }, {
        "orgCode": ""
    });
}