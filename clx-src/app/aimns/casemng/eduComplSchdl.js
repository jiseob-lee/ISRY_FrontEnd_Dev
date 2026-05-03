/************************************************
 * @파일명 : ComplHistb.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 4. 13. 오후 8:10:17
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sUserNo = util.Auth.getUserInfo(app, "ENFSN_NO"); //종사자번호

var sCaseMngNo = null;
var sCaseMngOdrno = null;
var casePrgrsStts = app.getHostAppInstance().getHost().id;

var sPicAuthrtSeCd = null; //담당자권한구분코드

//=================================================================================
// [Function]
//================================================================================= 

function callList(poData1, poData2) {
    sCaseMngNo = poData1;
    sCaseMngOdrno = poData2;
    
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO", sCaseMngNo);
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO", sCaseMngOdrno);
    
    doList();
}
exports.callList = callList;

function doList() {
    
    util.DataSet.clear(app, "dsEduComplSchdl");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            var dsEduComplSchdl = app.lookup("dsEduComplSchdl");
            
            if (dsEduComplSchdl.getRowCount() == 0) {
                dsEduComplSchdl.insertRow(0);
                dsEduComplSchdl.setValue(0, "CASE_MNG_NO", sCaseMngNo);
                dsEduComplSchdl.setValue(0, "CASE_MNG_ODRNO", sCaseMngOdrno);
            }
        }
        
        app.lookup("grpData").redraw();
    });
    app.lookup("dti8").focus();
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(appTitle, initValue) {
    
    util.Dialog.open(app, "appId", appTitle, 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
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
            
        }
        
    }, initValue);
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 사례단계에따른 컨트롤  ReadOnly 상태 설정
    if (casePrgrsStts == 'grpExcute') {
        // 실행단계
        util.Control.setReadOnly(app, true, ["dti7"]);
        util.Control.setReadOnly(app, false, ["dti6","dti8"]);
    } else if (casePrgrsStts == 'grpEnd') {
        // 종결단계
        util.Control.setReadOnly(app, false, ["dti6", "dti7"]);
        util.Control.setReadOnly(app, true, ["dti8"]);
    }
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDti6BeforeValueChange(e) {
    var dti6 = e.control;
    var dti8 = app.lookup("dti8");
    if(dti8.value == null || dti8.value == ''){
        util.Msg.alert(app,"INF-M000","종료일자를 선택하시려면 시작일자를 먼저 입력해 주셔야 합니다.");
        e.preventDefault();
    }
    if (e.newValue < dti8.value && e.newValue) {
        util.Msg.alert(app,"INF-M000","시작일자 이후로 선택해 주세요.")
        e.preventDefault();
    }
}