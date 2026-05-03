/************************************************
 * @파일명 : bbscttPopup2.js
 * @프로그램명 :  
 * @작성자 : Jang.Hee.Sun
 * @작성일자: 2023. 8. 30. 오후 2:56:58
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var msBrdDtlType = "READ";

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var user = userInfoMap.getDatas();
//=================================================================================
// [Function]
//================================================================================= 


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    var titleBox = app.lookup("ipb1");
    var dmDtlParam = app.lookup("dmDtlParam");
    
    if(voInitValue){
        var bbscttTtlNm = voInitValue["BBSCTT_TTL_NM"];  // 기존 게시글 제목
    
        titleBox.putValue(bbscttTtlNm);
        
        var bbscttEsntalNo = voInitValue["BBSCTT_ESNTAL_NO"]; 
        var bbscttTypeSeCd = voInitValue["BBSCTT_TYPE_SE_CD"]; 
        
        dmDtlParam.setValue("BBSCTT_ESNTAL_NO", bbscttEsntalNo);
        dmDtlParam.setValue("BBSCTT_TYPE_SE_CD", bbscttTypeSeCd);
    }
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    util.Submit.send(app, "subUpdateBoardTitle", function(pbSuccess) {
        
        app.close({
            complete : 'Y'
        });
        
            
    });
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    app.close();
}
