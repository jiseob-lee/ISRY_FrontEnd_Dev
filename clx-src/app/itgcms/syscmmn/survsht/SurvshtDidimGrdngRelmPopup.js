/************************************************
 * @파일명 : SurvshtDidimGrdngRelmPopup.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 10. 4. 오후 3:17:22
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
var util = createCommonUtil();


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    var initValue = app.getHostProperty("initValue");
    var dmSrvyDtl = app.lookup("dmSrvyDtl");
    // dmSrvyDtl.setValue("QUSTNB_MNG_NO" ,initValue["QUSTNB_MNG_NO"]);
    dmSrvyDtl.setValue("QUSTNB_TMPT_MNG_NO" ,initValue["QUSTNB_TMPT_MNG_NO"]);
    
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            //검색조건 공통코드조회 dsSxdcSeList dsGrdngCrtrList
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
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var dsList = app.lookup("dsList");
    
    dsList.setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            //검색조건 공통코드조회 
            util.Msg.alert(app, "저장 완료 되었습니다.", null, function(){
				 doList();
			 });
        }
    });
}
