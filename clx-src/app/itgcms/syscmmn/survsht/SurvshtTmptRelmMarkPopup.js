/************************************************
 * @파일명 : SurvshtTmptRelmMarkPopup.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 9. 30. 오전 10:53:49
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            //검색조건 공통코드조회
            doList();
        }
    });
}

function doList() {
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            //검색조건 공통코드조회
            
        }
    });
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    app.close();
}



/*
 * 그리드에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onGrdListDblclick(e){
    var grdList = e.control;
    var initValue = util.Grid.getDataRow(app, "grdList").getRowData();
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtDidimGrdngRelmPopup", "디딤센터 채점설정 관리", 1260, 560, function(){
        // 닫았을때 이벤트 정리 
        doList();
    }, initValue);  
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearchParam");
    
    dmSearch.setValue("strSearchKey", "tit");
    dmSearch.setValue("strSearchData", "");
    dmSearch.setValue("startDate", "");
    dmSearch.setValue("endDate", "");
    
    app.lookup("grpSearch").redraw();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    doList();
}
