/************************************************
 * @파일명 : iluMngAttendance.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 4. 07. 오후 2:50:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

function doList(psStatus) {
    
    var dmSearch = app.lookup("dmSearch");
    var dsList = app.lookup("dsList");
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        
        // 출석부 피벗 그리드를 그립니다.
        var vcAimsSattend = app.lookup("aimnsattendance1");
        if (!dmSearch.getValue("RESRCE_NO")) {
            vcAimsSattend.viewStatisTotal = null;
        } else {
            vcAimsSattend.viewStatisTotal = dsList.getValue(0, "CLASS_DAYCNT") + "T";
        }
        vcAimsSattend.setup();
        app.lookup("comGridTitle1").rowCount = vcAimsSattend.getRowCount();
        app.lookup("comGridTitle1").redraw();
        
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var cmnDaterangePicker1 = app.lookup("cmnDaterangePicker1");
    var cmb1 = app.lookup("cmb1");
    
    var dsResrce = app.lookup("dsResrce");
    var dsInst = app.lookup("dsInst");
    var dmUserInfo = app.lookup("dmUserInfo");
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            cmnDaterangePicker1.startDate = moment().subtract(1, 'months').format("YYYYMMDD");
            
            if (dsInst.getRowCount()!=1) {
                dsInst.insertRowData(0, false, {
                    "INST_NM": "선택",
                    "INST_NO": ''
                });
            } else {
                dsInst.setFilter("INST_NO == " + dmUserInfo.getValue("INST_NO"));
                cmb1.selectItem(0);
            }
            
            doList();
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 header-click 이벤트 발생 시 호출.
 * 헤더 아이템 클릭시 발생하는 이벤트(e.userData key : date, day)
 */
function onAimnsattendance1HeaderClick(e) {
    var aimnsattendance1 = e.control;
    var dmDtlParam = app.lookup("dmDtlParam");
    
    /**@type String*/
    var vsDate = e.userData.date;
    dmDtlParam.setValue("ATNC_YMD", vsDate);
    
    var initValue = {
        date: vsDate,
        day: e.userData.day,
        etc: "교육과정, 훈련기관 등",
        param: dmDtlParam.getDatas()
    }
    var vsTitle = vsDate.substr(0, 4) + "년 " + vsDate.substr(4, 2) + "월 " + vsDate.substr(6, 2) + "일 출석부 수정"
    // 출석부 수정 팝업 호출
    util.Dialog.open(app, "app/exam/demo/ijuMng/iluMngAttendanceCrud", vsTitle, 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            
            if (returnValue) {
                console.log("재조회 되었습니다. : " + returnValue);
                
                doList();
            }
        }
    }, initValue);
}

/*
 * 사용자 정의 컨트롤에서 detail-click 이벤트 발생 시 호출.
 * 출석부 아이템 클릭시 발생하는 이벤트(e.userData key : date(날짜),day(요일),name(이름),value(출석코드),label(출석명),reasonCode(사유코드),reasonNm(사유명))
 */
function onAimnsattendance1DetailClick(e) {
    var aimnsattendance1 = e.control;
    
    var initValue = e.userData;
    
    // 사유 코드있을경우 증빙서류 팝업 호출
    if (!ValueUtil.isNull(initValue["reasonCode"])) {
        util.Dialog.open(app, "app/exam/demo/ijuMng/iluMngAttendancePop1", "사유에 대한 증빙서류", 700, 250, function( /*cpr.events.CUIEvent*/ e) {
            
            // returnValue 처리
            
        }, initValue);
    }
}

/*
 * "임시버튼(개인출결정보 팝업 띄우기)" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    util.Dialog.open(app, "app/exam/demo/ijuMng/ijuMngAttendancePop2", "개인 출결 정보 ", 940, 760);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    var btnSearch = e.control;
    var cmb1 = app.lookup("cmb1");
    
    if (cmb1.value == '') {
        alert('교육기관을 선택해주세요');
        return;
    }
    doList();
}

/*
 * 사용자 정의 컨트롤에서 range-before-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 before-value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDaterangePicker1RangeBeforeValueChange(e) {
    var cmnDaterangePicker1 = e.control;
    var dmSearch = app.lookup("dmSearch");
    if (DateUtil.getDiffDay(e.userData["startDate"], e.userData["endDate"]) > 60) {
        util.Msg.alert(app, "시작날짜와 종료날짜의 차이가 60일 이내여야합니다.");
        e.preventDefault();
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb1 = e.control;
    var cmb2 = app.lookup("cmb2");
    
    var dsResrce = app.lookup("dsResrce");
    
    if (cmb1.value == '') {
        dsResrce.setFilter("INST_NO == ''");
    } else {
        dsResrce.setFilter("INST_NO == " + cmb1.value);
    }
    app.lookup("cmb2").selectItem(0);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    
    app.lookup("cmnDaterangePicker1").startDate = moment().subtract(1, 'months').format("YYYYMMDD");
    app.lookup("cmnDaterangePicker1").endDate = moment().format("YYYYMMDD");
    app.lookup("cmb1").selectItem(0);
    app.lookup("cmb2").selectItem(0);
    
    util.Control.redraw(app, "grpSearch");
}