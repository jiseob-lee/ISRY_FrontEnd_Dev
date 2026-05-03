/************************************************
 * @파일명 : TrlEmtInspTrpr.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2023. 2. 8. 오전 9:53:24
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

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            //비율 계산을 위한 각 영역별 인원 합
            var dsList = app.lookup("dsList");
            var cntNmpr = Number(dsList.getValue(0, "NOPE")) + Number(dsList.getValue(1, "NOPE")) + Number(dsList.getValue(2, "NOPE"));
            var befNope = Number(dsList.getValue(0, "BEF_NOPE")) + Number(dsList.getValue(1, "BEF_NOPE")) + Number(dsList.getValue(2, "BEF_NOPE"));
            var aftNope = Number(dsList.getValue(0, "AFT_NOPE")) + Number(dsList.getValue(1, "AFT_NOPE")) + Number(dsList.getValue(2, "AFT_NOPE"));
            
            app.lookup("dmNope").setValue("NOPE", cntNmpr);
            app.lookup("dmNope").setValue("BEF_NOPE", befNope);
            app.lookup("dmNope").setValue("AFT_NOPE", aftNope);
            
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
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            onBtnResetClick();
        }
        
        //메뉴 파라미터 세팅 --> 통계조회구분(내재화, 외현화)
        var paraCn = app.getAppProperty("PARA_CN");
        app.lookup("dmSearch").setValue("QUSTNB_CD", paraCn);
        
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    
    app.lookup("cmnDaterangePicker").startDate = moment().subtract(1, "month").format("YYYYMMDD");
    
    var cmbInst = app.lookup("cmb1");
    if (cmbInst.getItemCount() == 2) cmbInst.selectItem(1);
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb2 = app.lookup("cmb2");
    
    if (cmb2.getItemCount() == 2) cmb2.selectItem(1);
    else if (!cmb2.getItemByValue(cmb2.value)) cmb2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb2 = e.control;
    var cmb1 = app.lookup("cmb1");
    
    if (cmb2.value)
        cmb1.selectItemByValue(cmb2.getSelectionFirst().row.getValue("INST_NO"), false);
}