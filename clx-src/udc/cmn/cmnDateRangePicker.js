/************************************************
 * MrcDateRangePicker.js
 * Created at 2021. 11. 29. 오후 4:16:03.
 *
 * @author youminsang
 ************************************************/

//=================================================================================
// [Object]
//=================================================================================	

var util = createCommonUtil();

// floating calender
var _cal = null;
var grpCalWidth = 520 //캘린더 그룹 가로길이
var grpCalHeight = 300 //캘린더 그룹 높이

var beforePrevNavi;
var beforeNextNavi;

var maClickCalVal = [];
var mbSameCalVal = false;
var maDateValue = [];
var maNewValue = [];
var mbCalFocus = false;
var mbTargetStartDtiGrp = true;

//=================================================================================
// [Function]
//=================================================================================	

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 코드를 작성해야 합니다.
    var vsViewStartDate = "";
    var vsViewEndDate = "";
    
    var vsStartDate = app.getAppProperty("startDate");
    var vsEndDate = app.getAppProperty("endDate");
    
    if (!ValueUtil.isNull(vsStartDate)) {
        vsViewStartDate = moment(vsStartDate).format("YYYY-MM-DD");
    }
    
    if (!ValueUtil.isNull(vsEndDate)) {
        vsViewEndDate = moment(vsEndDate).format("YYYY-MM-DD");
    }
    
    return vsViewStartDate + " ~ " + vsViewEndDate;
};

/**
 * 캘린더 value를 반환한다.
 */
function getValues() {
    var vaResult = [];
    var vsStartDateVal = app.getAppProperty("startDate");
    var vsEndDateVal = app.getAppProperty("endDate");
    var vsFormat = app.getAppProperty("format");
    var vdTodayDate = moment().format(vsFormat);
    
    if (!ValueUtil.isNull(vsStartDateVal)) {
        vaResult.push(vsStartDateVal);
        
        if (!ValueUtil.isNull(vsEndDateVal)) {
            vaResult.push(vsEndDateVal);
        } else {
            vaResult.push(vsStartDateVal);
        }
        
        return vaResult;
        
    } else if (!ValueUtil.isNull(vsEndDateVal)) {
        vaResult.push(vsEndDateVal);
        vaResult.push(vsEndDateVal);
        
        return vaResult;
        
    } else {
        
        vaResult.push(vdTodayDate);
        vaResult.push(vdTodayDate);
    }
    
    return vaResult;
}

/**
 * 캘린더를 데이트 인풋 아래에 float시킨다.
 */
function floatGrpCal() {
    
    //캘린더가 플로팅 될 위치 계산
    var voContainer = app.getContainer();
    var vcGrpDti = app.lookup("grpDti");
    var vcGrpCal = app.lookup("grpCal");
    maClickCalVal = [];
    
    var voOffset = vcGrpDti.getActualRect();
    var voFloatPort = calcFloatPort();
    vcGrpCal.style.css({
        "position": "absolute",
        "top": voFloatPort.top,
        "left": voFloatPort.left,
        "width": grpCalWidth + "px",
        "height": grpCalHeight + "px"
    });
    
    // 캘린더 set
    var vcCalPrev = app.lookup("calPrev");
    var vcCalNext = app.lookup("calNext");
    var vcOptDate = app.lookup("optDate");
    
    var vaValues = getValues();
    
    var vcStartDti = app.lookup("startDti");
    var vcEndDti = app.lookup("endDti");
    
    vcCalPrev.putValues(vaValues);
    vcCalNext.putValues(vaValues);
    
    if (vaValues.length > 1) {
        /**@type String*/
        var vnPrevVal = replaceDate(vaValues[0]);
        var vnNextVal = replaceDate(vaValues[1]);
        
        beforePrevNavi = moment(vnPrevVal).toDate();
        
        if (moment(vnPrevVal).format("YYYYMM") === moment(vnNextVal).format("YYYYMM")) {
            beforeNextNavi = moment(vnNextVal).add(1, "month").toDate();
        } else {
            beforeNextNavi = moment(vnNextVal).toDate();
        }
        
        vcCalPrev.navigate(beforePrevNavi);
        vcCalNext.navigate(beforeNextNavi);
        
        vcOptDate.value = moment(vnPrevVal).format("YYYY-MM-DD") + " ~ " + moment(vnNextVal).format("YYYY-MM-DD");
    } else if (vaValues.length == 1) {
        var vnPrevVal = replaceDate(vaValues[0]);
        
        beforePrevNavi = moment(vnPrevVal).toDate();
        beforeNextNavi = moment(vnNextVal).add(1, "month").toDate();
        
        vcCalPrev.navigate(beforePrevNavi);
        vcCalNext.navigate(beforeNextNavi);
        
        vcOptDate.value = moment(vnPrevVal).format("YYYY-MM-DD") + " ~ " + moment(vnPrevVal).format("YYYY-MM-DD");
    }
    
    for (var i = 0; i < 2; i++) {
        vcCalPrev.navigateDown();
        vcCalNext.navigateDown();
    }
    
    //스크롤이 발생할 경우 캘린더 사라지도록 once 리스너 등록
    app.getRootAppInstance().getContainer().addEventListenerOnce("scroll", function() {
        app.lookup("startDti").blur();
        app.lookup("endDti").blur();
    });
    
    // 그룹을 플로팅
    app.getRootAppInstance().floatControl(vcGrpCal);
    vcGrpCal.visible = true;
    vcCalPrev.focus();
    
    var vbPreventInput = app.getAppProperty("preventInput");
    
    // preventInput = false 캘린더가 플로팅됬을때 수정금지 
    if (!vbPreventInput) {
        vcStartDti.readOnly = true;
        vcEndDti.readOnly = true;
    }
    
    // 전역변수로 저장
    _cal = vcGrpCal;
    
    hiddenNaviBtn();
}

/**
 * 플로팅 위치 계산
 */
function calcFloatPort() {
    
    //캘린더가 float되어야 할 위치를 계산
    var voRootContainer = app.getRootAppInstance().getContainer();
    var voViewPort = voRootContainer.getViewPortRect();
    var vcGrpDti = app.lookup("grpDti");
    var voOffset = vcGrpDti.getActualRect();
    var vcGrpCal = app.lookup("grpCal");
    
    //아래에 float시킬지 여부
    var vbIsBottomFloat = true;
    var vbIsLeftFloat = true;
    var voFloatPort = {
        top: "0px",
        left: "0px"
    }
    
    //캘린더가 아래에 위치해야하는지 여부	
    vbIsBottomFloat = voOffset.top + voOffset.height + grpCalHeight > voViewPort.height ? (voOffset.top - grpCalHeight < 0 ? true : false) : true;
    voFloatPort.top = vbIsBottomFloat ? voOffset.top + voOffset.height + "px" : voOffset.top - grpCalHeight + "px";
    
    //캘린더가 왼쪽에 위치해야 하는지 여부
    vbIsLeftFloat = voOffset.left + grpCalWidth > voViewPort.width ? (voOffset.right - grpCalWidth < 0 ? true : false) : true;
    voFloatPort.left = vbIsLeftFloat ? voOffset.left + "px" : voOffset.right - grpCalWidth + "px";
    
    return voFloatPort;
}

/**
 * 캘린더를 숨긴다.
 */
function hideGrpCal() {
    
    var vcStartDti = app.lookup("startDti");
    var vcEndDti = app.lookup("endDti");
    
    //캘린더가 존재하지 않으면 return 
    if (_cal == null) return;
    
    //캘린더 숨김 처리보이지 않도록 처리
    var voContainer = app.getContainer();
    
    voContainer.addChild(_cal, {
        "top": "0px",
        "left": "-300px",
        "width": "300px",
        "height": "300px"
    });
    _cal.visible = false;
    
    var vbPreventInput = app.getAppProperty("preventInput");
    
    // preventInput = false 캘린더가 숨겨졌을때 수정 
    if (!vbPreventInput) {
        vcStartDti.readOnly = false;
        vcEndDti.readOnly = false;
    }
    
    //캘린더 전역변수 초기화
    _cal = null;
    
    maNewValue = [];
}

/**
 * 조건에 따라 캘린더 네비게이션 버튼과 minDate, maxDate를 설정한다. 
 */
function hiddenNaviBtn(pcTargetCal, pdDate) {
    
    if (!_cal) return;
    
    /**@type cpr.controls.Calendar*/
    var vcCalPrev = _cal.getChildren()[0];
    /**@type cpr.controls.Calendar*/
    var vcCalNext = _cal.getChildren()[1];
    
    var vsPrevCurt = vcCalPrev.current;
    var vsNextCurt = vcCalNext.current;
    
    var vdPrevCurtDate = moment(vsPrevCurt).format("YYYYMM");
    var vdNextCurtDate = moment(vsNextCurt).format("YYYYMM");
    
    var vdPrevAddDate = moment(vsPrevCurt).add(1, 'months').format("YYYYMM");
    var vdNextSubDate = moment(vsNextCurt).subtract(1, 'months').format("YYYYMM");
    
    if (vdPrevCurtDate > vdNextCurtDate) {
        
        if (vcCalPrev == pcTargetCal) {
            vcCalPrev.navigate(moment(vsNextCurt).subtract(1, 'months').toDate());
        } else if (vcCalNext == pcTargetCal) {
            vcCalNext.navigate(moment(vsPrevCurt).add(1, 'months').toDate());
        }
        
        vcCalPrev.style.header.setClasses("next-hidden");
        vcCalNext.style.header.setClasses("prev-hidden");
        
        return;
    } else if (vdPrevAddDate == vdNextCurtDate) {
        
        // 네비 버튼 hidden 처리
        vcCalPrev.style.header.setClasses("next-hidden");
        vcCalNext.style.header.setClasses("prev-hidden");
        
        if (pcTargetCal) pcTargetCal.focus();
        
    } else {
        vcCalPrev.style.header.removeClass("next-hidden");
        vcCalNext.style.header.removeClass("prev-hidden");
    }
    
    // 네비 max, min 적용	
    vcCalPrev.maxDate = moment(vsNextCurt).subtract(1, "month").endOf("month").toDate();
    vcCalNext.minDate = moment(vsPrevCurt).add(1, "month").startOf("month").toDate();
}

/**
 * 특수문자를 제거한 Date Value를 반환한다.
 * @param {String} psDateVal 문자형 데이트 값
 */
function replaceDate(psDateVal) {
    psDateVal = String(psDateVal);
    var returnVal = psDateVal.replace(/[^0-9]/gi, "");
    
    // YYYYMMDD 외 HHMMSS 시간 입력시 형식 치환
    returnVal = returnVal.length > 8 ? returnVal.replace(/^(.{8})/, '$1 ') : returnVal;
    
    return returnVal;
}

//=================================================================================
// [Control Event]
//=================================================================================	

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw( /* cpr.events.CUIEvent */ e) {
    
    var host = app.getHost();
    var vcStartDti = app.lookup("startDti");
    var vcEndDti = app.lookup("endDti");
    var vcGrpDti = app.lookup("grpDti");
    
    // fieldLabel 설정
    var vsHostFieldLabel = host.fieldLabel;
    
    vcStartDti.fieldLabel = vsHostFieldLabel + " 시작일자";
    vcEndDti.fieldLabel = vsHostFieldLabel + " 종료일자";
    
    var vsStartDate = app.getAppProperty("startDate");
    var vsEndDate = app.getAppProperty("endDate");
    var vsFormat = app.getAppProperty("format");
    var vdTodayDate = moment().format(vsFormat);
    
    if (ValueUtil.isNull(vsStartDate) || vsStartDate == "null") {
        vcStartDti.putValue("");
    } else {
        
        if (vsStartDate === "Today") {
            vcStartDti.putValue(vdTodayDate);
        } else {
            vcStartDti.putValue(vsStartDate);
        }
    }
    
    if (ValueUtil.isNull(vsEndDate) || vsEndDate == "null") {
        vcEndDti.putValue("");
    } else {
        if (vsEndDate === "Today") {
            vcEndDti.putValue(vdTodayDate);
        } else {
            vcEndDti.putValue(vsEndDate);
        }
    }
    
    // readOnly 동작시 view 설정
    if (host.readOnly) {
        var vcOptView = app.lookup("optView");
        
        var vsViewStartDate = "";
        var vsViewEndDate = "";
        var vsStartVal = vcStartDti.value;
        var vsEndVal = vcEndDti.value;
        if (!ValueUtil.isNull(vsStartVal)) {
            
            if(vsStartVal.length > 8) vsStartVal = vsStartVal.substr(0, 8);
            vsViewStartDate = moment(vsStartVal).format("YYYY-MM-DD");            
        }
       
        if (!ValueUtil.isNull(vsEndVal)) {
            
            if(vsEndVal.length > 8) vsEndVal = vsEndVal.substr(0, 8);
            vsViewEndDate = moment(vsEndVal).format("YYYY-MM-DD");
        }        
        vcOptView.value = vsViewStartDate + " ~ " + vsViewEndDate;
        
        vcGrpDti.getLayout().setColumnVisible(0, true);
        vcGrpDti.getLayout().setColumnVisible(1, false);
        vcGrpDti.getLayout().setColumnVisible(2, false);
        vcGrpDti.getLayout().setColumnVisible(3, false);
        vcGrpDti.getLayout().setColumnVisible(4, false);
        
    } else {
        vcGrpDti.getLayout().setColumnVisible(0, false);
        vcGrpDti.getLayout().setColumnVisible(1, true);
        vcGrpDti.getLayout().setColumnVisible(2, true);
        vcGrpDti.getLayout().setColumnVisible(3, true);
        vcGrpDti.getLayout().setColumnVisible(4, true);
    }
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    var vcStartDti = app.lookup("startDti");
    var vcEndDti = app.lookup("endDti");
    
    if (e.property == "preventInput") {
        var vbPreventInput = e.newValue;
        
        // preventInput 값에 따른 입력 제어
        vcStartDti.readOnly = e.newValue;
        vcEndDti.readOnly = e.newValue;
        
        // preventInput 값에 따른 autoSelect 적용
        vcStartDti.autoSelect = !vbPreventInput;
        vcEndDti.autoSelect = !vbPreventInput;
        
    } else if (e.property == "required") {
        
        vcStartDti.userAttr("required", "Y");
        vcEndDti.userAttr("required", "Y");
        
    } else if (e.property == "startDate") {
        app.getContainer().redraw();
    } else if (e.property == "endDate") {
        app.getContainer().redraw();
    }
}

/*
 * 캘린더에서 value-change 이벤트 발생 시 호출.
 * Calendar의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCalValueChange( /* cpr.events.CValueChangeEvent */ e) {
    
    if (!_cal) return;
    
    var vcCalPrev = _cal.getChildren()[0];
    var vcCalNext = _cal.getChildren()[1];
    var vcOptDate = _cal.getAllRecursiveChildren()[3];
    var vaOldValues = [];
    
    maClickCalVal.push(e.newValue);
    
    if (!ValueUtil.isNull(e.oldValue)) {
        vaOldValues = e.oldValue.split(",");
    }
    var vaNewValues = e.newValue.split(",");
    
    // 첫번째 데이트 선택했을 경우 기존 데이터 처리
    if (maClickCalVal.length == 1 && vaOldValues.length > 0) {
        
        if (!mbTargetStartDtiGrp) {
            vaNewValues.push(vaOldValues[0]);
        } else if (vaOldValues.length > 1) {
            vaNewValues.push(vaOldValues[1]);
        }
        
    } else if (maClickCalVal.length > 1) {
        vaNewValues = maClickCalVal;
    }
    
    vaNewValues.sort();
    
    if (vaNewValues.length > 1) {
        vaNewValues.forEach(function(each, idx) {
            var format = app.getAppProperty("format");
            vaNewValues[idx] = moment(each).format(format);
        });
    }
    
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        vcCalPrev.putValues(vaNewValues);
        vcCalNext.putValues(vaNewValues);
        
        vcCalPrev.navigate(beforePrevNavi);
        vcCalNext.navigate(beforeNextNavi);
        
        var startDate = moment(vaNewValues[0]).format("YYYY-MM-DD");
        var endDate = moment(vaNewValues[1]).format("YYYY-MM-DD");
        
        vcOptDate.value = startDate + " ~ " + endDate;
    });
    
    if (maClickCalVal.length > 1 && vaNewValues.length > 1) {
        var dti1 = app.lookup("startDti");
        var dti2 = app.lookup("endDti");
        if (vaNewValues) {
            maNewValue = vaNewValues;
            
            var list = [dti1, dti2];
            
            // before-value-change 이벤트 발생
            var beforeEvent = new cpr.events.CAppEvent("range-before-value-change");
            beforeEvent.userData = {
                "startDate": vaNewValues[0],
                "endDate": vaNewValues[1]
            }
            
            var vbSuccess = app.dispatchEvent(beforeEvent);
            
            if (!vbSuccess) {
                hideGrpCal();
                
                return;
            }
            
            vaNewValues.forEach(function(each, idx) {
                
                list[idx].putValue(each);
                
                // 캘린더로 선택시 모든값 변경 이 후  value-change 이벤트 발생
                if (idx == 1) {
                    var event = new cpr.events.CAppEvent("range-value-change");
                    event.userData = {
                        "startDate": vaNewValues[0],
                        "endDate": vaNewValues[1]
                    }
                    app.dispatchEvent(event);
                }
            });
            
            maClickCalVal = [];
            hideGrpCal();
        }
    }
}

/*
 * 캘린더에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onCalBlur( /* cpr.events.CFocusEvent */ e) {
    
    if (!_cal) return;
    
    var calPrevFocused = _cal.getChildren()[0].focused;
    var calNextFocused = _cal.getChildren()[1].focused;
    var btnCancleFocused = _cal.getAllRecursiveChildren()[4].focused;
    var btnApplyFocused = _cal.getAllRecursiveChildren()[5].focused;
    
    var grpDti = app.lookup("grpDti");
    
    //두개의 캘린더중 하나라도 포커스가 있으면 캘린더 팝업 닫지 않습니다.
    if (calPrevFocused || calNextFocused || mbCalFocus) {
        return;
    }
    
    // 데이트 인풋으로 일어난 경우 캘린더를 숨기지 않습니다.
    var relatedTargetControl = e.relatedTargetControl;
    if (relatedTargetControl && relatedTargetControl.getParent() == grpDti) {
        return;
    }
    
    if (_cal) {
        hideGrpCal();
    }
}

/*
 * 캘린더에서 before-value-change 이벤트 발생 시 호출.
 * Calendar의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onCalPrevBeforeValueChange( /* cpr.events.CValueChangeEvent */ e) {
    /**
     * @type cpr.controls.Calendar
     */
    var calPrev = e.control;
    
    if (!_cal) return;
    
    beforePrevNavi = calPrev.current;
}

/*
 * 캘린더에서 before-value-change 이벤트 발생 시 호출.
 * Calendar의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onCalNextBeforeValueChange( /* cpr.events.CValueChangeEvent */ e) {
    /** 
     * @type cpr.controls.Calendar
     */
    var calNext = e.control;
    
    if (!_cal) return;
    
    beforeNextNavi = calNext.current;
}

/*
 * 캘린더에서 navigate 이벤트 발생 시 호출.
 * Calendar의 다음 또는 이전 달력으로 이동 했을때 발생하는 이벤트.
 */
function onCalPrevNavigate( /* cpr.events.CDateEvent */ e) {
    hiddenNaviBtn(e.control, e.date);
}

/*
 * 캘린더에서 navigate 이벤트 발생 시 호출.
 * Calendar의 다음 또는 이전 달력으로 이동 했을때 발생하는 이벤트.
 */
function onCalNextNavigate( /* cpr.events.CDateEvent */ e) {
    hiddenNaviBtn(e.control, e.date);
    
}

/*
 * 데이트 인풋에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onDateKeydown( /* cpr.events.CKeyboardEvent */ e) {
    
    var parent = app.getHost().getParent();
    
    // 부모가 그리드 일시 그리드 enter, esc 동작에 hideKeyPad 적용
    if (parent instanceof cpr.controls.Grid) {
        if (e.keyCode == cpr.events.KeyCode.ENTER || e.keyCode == cpr.events.KeyCode.ESC) {
            hideGrpCal();
        }
    }
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrpDtiClick( /* cpr.events.CMouseEvent */ e) {
    
    // 부모가 readOnly이면 float 동작 x	
    if (app.getHost().readOnly) return;
    
    // UI 변경으로 인한 무조건 true처리
    mbTargetStartDtiGrp = true;
    
    var vcTargetCtrl = e.targetControl;
    var vbPreventInput = app.getAppProperty("preventInput");
    var vcStartDti = app.lookup("startDti");
    var vcEndDti = app.lookup("endDti");
    
    if (vbPreventInput) {
        // 데이트 인풋 클릭시 캘린더를 플로팅하고 캘린더가 존재하면 숨깁니다.
        !_cal ? floatGrpCal() : hideGrpCal();
    } else {
        if (vcTargetCtrl instanceof cpr.controls.Button) {
            !_cal ? floatGrpCal() : hideGrpCal();
        } else {
            !_cal ? "" : hideGrpCal();
        }
    }
}

/*
 * 데이트 인풋에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onDtiBlur( /* cpr.events.CFocusEvent */ e) {
    
    var vcStartDti = app.lookup("startDti");
    var vcEndDti = app.lookup("endDti");
    var vcBtnEndDti = app.lookup("btnEndDti");
    var vcGrpDti = app.lookup("grpDti");
    
    // 컴포넌트 내부 하나라도 포커스가 있으면 캘린더 팝업을 닫지 않습니다.
    if (vcBtnEndDti.focused || vcStartDti.focused || vcEndDti.focused) {
        return;
    }
    
    // 캘린더 동작으로 일어난 경우 캘린더를 숨기지 않습니다.
    var relatedTargetControl = e.relatedTargetControl;
    if (relatedTargetControl && (relatedTargetControl == _cal || relatedTargetControl.getParent() == _cal)) {
        return;
    }
    
    if (_cal) {
        hideGrpCal();
    }
}

/*
 * 버튼(btnStartDti)에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onBtnDtiBlur( /* cpr.events.CFocusEvent */ e) {
    
    var vcStartDti = app.lookup("startDti");
    var vcEndDti = app.lookup("endDti");
    var vcBtnEndDti = app.lookup("btnEndDti");
    var vcGrpDti = app.lookup("grpDti");
    
    // 컴포넌트 내부 하나라도 포커스가 있으면 캘린더 팝업을 닫지 않습니다.
    if (vcBtnEndDti.focused || vcStartDti.focused || vcEndDti.focused) {
        return;
    }
    
    // 캘린더 동작으로 일어난 경우 캘린더를 숨기지 않습니다.
    var relatedTargetControl = e.relatedTargetControl;
    if (relatedTargetControl && (relatedTargetControl == _cal || relatedTargetControl.getParent() == _cal)) {
        return;
    }
    
    if (_cal) {
        hideGrpCal();
    }
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onStartDtiBeforeValueChange( /* cpr.events.CValueChangeEvent */ e) {
    /** 
     * @type cpr.controls.DateInput
     */
    var vcStartDti = e.control;
    var vcEndDti = app.lookup("endDti");
    var vsStartVal = e.newValue;
    var vsEndVal;
    
    // preventInput 설정시 before-value-change 이벤트 발생
    var beforeEvent = new cpr.events.CAppEvent("range-before-value-change");
    beforeEvent.userData = {
        "startDate": vsStartVal,
        "endDate": vcEndDti.value
    }
    
    var vbSuccess = app.dispatchEvent(beforeEvent);
    
    if (!vbSuccess) e.preventDefault();
    
    // 시작날짜가 종료날짜보다 큰 경우 처리
    if (maNewValue.length > 1) { // 캘린더를 호출해서 클릭했을경우        
        vsEndVal = maNewValue[1];
    } else {
        vsEndVal = vcEndDti.value;
    }
    
    var vnStartVal;
    var vnEndVal;
    
    if (mbSameCalVal) {
        vnStartVal = replaceDate(maClickCalVal[0]);
        vnEndVal = replaceDate(maClickCalVal[0]);
        
        mbSameCalVal = false;
    } else {
        vnStartVal = replaceDate(vsStartVal);
        vnEndVal = replaceDate(vsEndVal);
    }
    
    // 시작일을 직접 입력시 종료일자보다 크면 종료일자 초기화
    if (!app.getAppProperty("preventInput") && moment(vnStartVal).isAfter(moment(vnEndVal))) {
        
        vcEndDti.clear();
        
        // 이전값이 존재하면 이전값으로, 이전 값 없을시 minDate
        //        var vnOldVale = replaceDate(e.oldValue);
        //        var vbIsValid = moment(vnOldVale).isValid();        
        //        util.Msg.alert(app, "시작일자는 종료일자보다 이후일 수 없습니다.", null, null, null, app.lookup("startDti"));
        //        
        //        if (e.oldValue && vbIsValid) {
        //            vcStartDti.value = e.oldValue;
        //        } else {
        //            vcStartDti.value = moment(vcStartDti.minDate).format("YYYYMMDD");
        //        }
        //        
        //        e.preventDefault();
        
    }
    
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onEndDtiBeforeValueChange( /* cpr.events.CValueChangeEvent */ e) {
    /**
     * @type cpr.controls.DateInput
     */
    var vcEndDti = e.control;
    var vcStartDti = app.lookup("startDti");
    var vsEndVal = e.newValue;
    var vsStartVal;
    
    // preventInput 설정시 before-value-change 이벤트 발생
    var beforeEvent = new cpr.events.CAppEvent("range-before-value-change");
    beforeEvent.userData = {
        "startDate": vcStartDti.value,
        "endDate": vsEndVal
    }
    
    var vbSuccess = app.dispatchEvent(beforeEvent);
    
    if (!vbSuccess) e.preventDefault();
    
    // 시작날짜가 종료날짜보다 큰 경우 처리
    if (maNewValue.length > 1) { // 캘린더를 호출해서 클릭했을경우        
        vsStartVal = maNewValue[0];
    } else {
        vsStartVal = vcStartDti.value;
    }
    
    var vnStartVal;
    var vnEndVal;
    
    // 동일한 날짜를 클릭했을경우   
    if (mbSameCalVal) {
        
        vnStartVal = replaceDate(maClickCalVal[0]);
        vnEndVal = replaceDate(maClickCalVal[0]);
        
        mbSameCalVal = false;
    } else {
        vnStartVal = replaceDate(vsStartVal);
        vnEndVal = replaceDate(vsEndVal);
    }
    
    // 종료날짜가 시작날짜보다 이전인 경우 처리
    if (!app.getAppProperty("preventInput") && moment(vnEndVal).isBefore(moment(vnStartVal))) {
        
        vcStartDti.clear();
        // 이전값이 존재하면 이전값으로, 이전 값 없을시 maxDate		
        //        var vnOldVale = replaceDate(e.oldValue);
        //        var vbIsValid = moment(vnOldVale).isValid();
        //        
        //        util.Msg.alert(app, "시작일자는 종료일자보다 이후일 수 없습니다.", null, null, null, app.lookup("startDti"));
        //        
        //        if (e.oldValue && vbIsValid) {
        //            vcEndDti.value = e.oldValue;
        //        } else {
        //            vcEndDti.value = moment(vcEndDti.maxDate).format("YYYYMMDD");
        //        }
        //        e.preventDefault();
    }
}

/*
 * 그룹에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onGrpDtiKeydown( /* cpr.events.CKeyboardEvent */ e) {
    
    // 캘린터 플로팅시 ESC Key 캘린더 숨김 처리	
    if (e.keyCode == cpr.events.KeyCode.ESC) {
        if (_cal) hideGrpCal();
    }
}

/*
 * 데이트 인풋에서 dispose 이벤트 발생 시 호출.
 * 컨트롤이 dispose될 때 호출되는 이벤트.
 */
function onStartDtiDispose(e) {
    var startDti = e.control;
    
    if (_cal) {
        hideGrpCal();
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onStartDtiValueChange(e) {
    var startDti = e.control;
    
    // preventInput 설정시 value-change 이벤트 발생
    var event = new cpr.events.CAppEvent("range-value-change");
    event.userData = {
        "startDate": startDti.value,
        "endDate": app.lookup("endDti").value
    }
    app.dispatchEvent(event);
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onEndDtiValueChange(e) {
    var endDti = e.control;
    
    // preventInput 설정시 value-change 이벤트 발생
    var event = new cpr.events.CAppEvent("range-value-change");
    event.userData = {
        "startDate": app.lookup("startDti").value,
        "endDate": endDti.value
    }
    app.dispatchEvent(event);
}

/*
 * "취소" 버튼(btnCancle)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCancleClick(e) {
    var btnCancle = e.control;
    
    if (_cal) {
        hideGrpCal();
    }
    
}

/*
 * "적용" 버튼(btnApply)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnApplyClick(e) {
    var btnApply = e.control;
    
    if (_cal) {
        
        var vcCalPrev = _cal.getChildren()[0];
        var vaNewValues = vcCalPrev.values;
        
        var dti1 = app.lookup("startDti");
        var dti2 = app.lookup("endDti");
        if (vaNewValues) {
            maNewValue = vaNewValues;
            
            var list = [dti1, dti2];
            
            // before-value-change 이벤트 발생
            var beforeEvent = new cpr.events.CAppEvent("range-before-value-change");
            beforeEvent.userData = {
                "startDate": vaNewValues[0],
                "endDate": vaNewValues[1]
            }
            
            var vbSuccess = app.dispatchEvent(beforeEvent);
            
            if (!vbSuccess) {
                hideGrpCal();
                
                return;
            }
            
            vaNewValues.forEach(function(each, idx) {
                
                list[idx].putValue(each);
                
                // 캘린더로 선택시 모든값 변경 이 후  value-change 이벤트 발생
                if (idx == 1) {
                    var event = new cpr.events.CAppEvent("range-value-change");
                    event.userData = {
                        "startDate": vaNewValues[0],
                        "endDate": vaNewValues[1]
                    }
                    app.dispatchEvent(event);
                }
            });
            
            maClickCalVal = [];
            hideGrpCal();
        }
    }
}

/*
 * 그룹에서 focusin 이벤트 발생 시 호출.
 * 컨트롤 및 컨트롤의 하위 요소가 포커스를 획득하기 직전 발생하는 이벤트.
 */
function onGrpCalFocusin(e) {
    var grpCal = e.control;
    
    if (_cal) {
        mbCalFocus = true;
        _cal.style.addClass("udc-focus");
    }
}

/*
 * 그룹에서 focusout 이벤트 발생 시 호출.
 * 컨트롤 밑 컨트롤의 하위 요소가 포커스를 잃기 직전 발생하는 이벤트.
 */
function onGrpCalFocusout(e) {
    var grpCal = e.control;
    if (_cal) {
        mbCalFocus = false;
        _cal.style.removeClass("udc-focus");
    }
}

/*
 * 그룹에서 focusin 이벤트 발생 시 호출.
 * 컨트롤 및 컨트롤의 하위 요소가 포커스를 획득하기 직전 발생하는 이벤트.
 */
function onGrpDtiFocusin(e) {
    var grpDti = e.control;
    
    grpDti.style.addClass("udc-focus");
}

/*
 * 그룹에서 focusout 이벤트 발생 시 호출.
 * 컨트롤 밑 컨트롤의 하위 요소가 포커스를 잃기 직전 발생하는 이벤트.
 */
function onGrpDtiFocusout(e) {
    var grpDti = e.control;
    
    var vbFocus = false;
    grpDti.style.removeClass("udc-focus");
}