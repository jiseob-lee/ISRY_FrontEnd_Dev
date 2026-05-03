/************************************************
 * @파일명 : cnterprecoexmn.js
 * @프로그램명 :  
 * @작성자 : Kim MyeongHee
 * @작성일자: 2022. 6. 13. 오전 10:23:24
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Kim MyeongHee
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var _last = [5, 3, 2, 8, 2, 5];
var crtrYr = null; // 기준연도
var instNo = null;

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    //	util.Submit.send(app, "subList", function(pbSuccess){
    //		if(pbSuccess) {
    //			if(psStatus == "save"){
    //				//갱신된 데이터가 조회되었습니다.
    //				util.Msg.notify(app, "INF-M005");
    //			}else{
    //				//조회되었습니다.
    //				util.Msg.notify(app, "INF-M001");
    //			}
    //		}
    //	});
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup() {
    var initValue = {};
    util.Dialog.open(app, "app/drmgs/cnter/cnterEnfsnDetailPopup", "appTitle", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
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
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    instNo = util.Auth.getUserInfo(app, "INST_NO");
    instNo = 78;
    var sDate = new Date();
    var nYear = sDate.getFullYear(); // 현재연도
    var nMonth = sDate.getMonth()+1; // 현재 월
    if(nMonth < 7){ // 1월 ~ 6월
        crtrYr = nYear; // 기준연도는 현재연도
    } else { // 7월 ~ 12월
        crtrYr = nYear + 1; // 기준연도는 현재연도 + 1
    }
    util.DataMap.setValue(app, "dmInfo", "INST_NO", instNo);
    util.DataMap.setValue(app, "dmInfo", "CRTR_YR", crtrYr);
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
    //	util.Submit.send(app, "subOnload", function(pbSuccess){
    //		if(pbSuccess){
    //			
    //		}
    //	});
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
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
}

function initBtn(num) {
    //_last = [5, 3, 2, 8, 2, 5];
    for (var i = 0; i < _last[num - 1]; i++) {
        app.lookup('btn' + num + (i + 1)).enabled = true;
    }
}

/*
 * "설치 및 위탁정보" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(e){
    var btn12 = e.control;
    app.lookup('기본정보').visible = false;
    app.lookup('설치및위탁정보').visible = true;
    app.lookup('시설정보').visible = false;
    app.lookup('운영정보').visible = false;
    app.lookup('청소년상담전화1388').visible = false;
}

/*
 * "기본정보" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e){
    var btn11 = e.control;
    app.lookup('기본정보').visible = true;
    app.lookup('설치및위탁정보').visible = false;
    app.lookup('시설정보').visible = false;
    app.lookup('운영정보').visible = false;
    app.lookup('청소년상담전화1388').visible = false;
}

/*
 * "시설정보" 버튼(btn14)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn14Click(e){
    var btn14 = e.control;
    app.lookup('기본정보').visible = false;
    app.lookup('설치및위탁정보').visible = false;
    app.lookup('시설정보').visible = true;
    app.lookup('운영정보').visible = false;
    app.lookup('청소년상담전화1388').visible = false;
}

/*
 * "운영정보" 버튼(btn15)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn15Click(e){
    var btn15 = e.control;
    app.lookup('기본정보').visible = false;
    app.lookup('설치및위탁정보').visible = false;
    app.lookup('시설정보').visible = false;
    app.lookup('운영정보').visible = true;
    app.lookup('청소년상담전화1388').visible = false;
}

/*
 * "청소년상담전화1388" 버튼(btn13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn13Click(e){
    var btn13 = e.control;
    app.lookup('기본정보').visible = false;
    app.lookup('설치및위탁정보').visible = false;
    app.lookup('시설정보').visible = false;
    app.lookup('운영정보').visible = false;
    app.lookup('청소년상담전화1388').visible = true;
}
