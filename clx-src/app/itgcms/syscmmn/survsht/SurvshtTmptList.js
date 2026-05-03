/************************************************
 * @파일명 : SurvshtTmptList.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 6. 20. 오전 11:22:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.07.28 Cha.Yoon.Hee 디자인 수정]
 ************************************************/
var util = createCommonUtil();
var untTaskwkSeCd = "";
var untTaskwk = "";

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    
    untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");   // 단위업무
    untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK"); // 현재 선택된 단위업무
        
    //untTaskwk = "U07";
      
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            //검색조건 공통코드조회
            app.lookup("cmbSearch").selectItem(0);
            app.lookup("cmbSearch3").selectItem(0);
            
            if( untTaskwk != "U15" ){
                app.lookup("cmbSearch2").readOnly = true;
                app.lookup("dmSearchParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);
                
                if(untTaskwk == "U07"){
                    app.lookup("btnQesitmList2").visible = true;
                }else{
                    app.lookup("btnQesitmList2").visible = false;
                }
                                
            }else{
                app.lookup("dmSearchParam").setValue("UNT_TASKWK_SE_CD", "");
                app.lookup("cmbSearch2").readOnly = false;
                
                app.lookup("btnQesitmList2").visible = true;
            }
    
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) { 
    
    util.DataMap.setValue(app, "dmPage", "pageNo", 1);
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신되 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
        }
    });
}
exports.doList = doList;

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    doList();
}

/*
 * "설문 템플릿 등록" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtMmnTmptPopup", "설문지 템플릿 관리", 940, 760, function(){
        doList();
    });
}

/*
 * "문항 목록" 버튼(btnQesitmList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnQesitmListClick(e){
    var btnQesitmList = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/QesitmList", "설문 문항 목록", 940, 760, function(){
        doList();
    });
}



/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    
    var dmSearchParam = app.lookup("dmSearchParam");
    
    dmSearchParam.setValue("strSearchKey", "00");
    dmSearchParam.setValue("strSearchData", "");
    dmSearchParam.setValue("startDate", "");
    dmSearchParam.setValue("endDate", "");
    dmSearchParam.setValue("USE_YN", "");
    
        if( untTaskwk != "U15" ){
            app.lookup("dmSearchParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);
        }else{
            app.lookup("dmSearchParam").setValue("UNT_TASKWK_SE_CD", "");
        }
    
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * "디딤센터 채점설정" 버튼(btnQesitmList2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnQesitmList2Click(e){
    var btnQesitmList2 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtTmptRelmMarkPopup", "디딤센터 영역별 채점설정", 940, 760, function(){
        // 닫았을때 이벤트 정리 
        doList();
    }); 
}

/*
 * 그리드에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onGrdListDblclick(e){
    var grdList = e.control;
    
    var initValue = util.Grid.getDataRow(app, "grdList").getRowData();
    console.log("상세진입 팝업 호출 넘어가는 데이터", initValue);
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtMmnTmptPopup", "설문지 템플릿 관리", 940, 760, function(){
        // 닫았을때 이벤트 정리 
        doList();
    }, initValue); 
}
