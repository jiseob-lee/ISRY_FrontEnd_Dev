/************************************************
 * @파일명 : totalSubscriberStats.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 25. 오후 6:06:10
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 수정 : 2022. 6. 13. Cha.Yoon.Hee
 * - 수정  : 2023. 3. 8. Kim Hai Ryong
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var moGridInit = null;
var statsYear = moment().format("YYYY");

//=================================================================================
// [Function]
//================================================================================= 

function doList() {
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            doListDetail();
        }
    });
    util.Control.reset(app, "grdList2");
}

/**
 * 목록 데이터 상세 조회
 * 
 */
function doListDetail() {
    util.Control.redraw(app, "grdList2");    
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 그리드 초기값 저장
    app.lookup("dti").value = statsYear;
    
    doList();

}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    app.lookup("dti").value = statsYear;

}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e){
    
    var dmSearch = app.lookup("dmSearch");
    var statsYM = util.DataSet.getValue(app, "dsList", e.rowIndex, "YM"); // 조회 년월
    
    statsYM = statsYM.replace('-','');
    dmSearch.setValue("statsYM", statsYM); // 조회 년월
    
    util.Submit.send(app, "subListDetail", function(pbSuccess){
        if(pbSuccess) {
            doListDetail();
        }
    });
    
}

