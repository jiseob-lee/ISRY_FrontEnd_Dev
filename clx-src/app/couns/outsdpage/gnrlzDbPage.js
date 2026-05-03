/************************************************
 * @파일명 : gnrlzDbPage.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 12. 9. 오후 2:26:49
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var hidSERVER = "cyberm.cyber1388.kr";

//=================================================================================
// [Function]
//=================================================================================

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 로그인 ID 및 종사자역할구분코드 가져오기
    var loginId = "";
    var loginRole = 3;
    var userGroupAuthrt = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
    /*
     * 청소년상담1388 종합DB의 loginRole의 값을 현재 TO-BE 서비스의 그룹권한구분코드의 값으로 수정 필요 _ 2023.03.13 
     * (12월에 이야기는 해놓은 상태 아직 처리해준거 같지 않음) 
     * AS-IS : session(AdminLevel) = mem_role ▷ 1 : 관리자 / 2 : 슈퍼바이저 / 3 : 일반상담자
     * TO-BE : GROUP_AUTHRT_SE_CD ▷ 310 : 총괄관리자 / 320 : 기관관리자 / 340 : 담당자(상담원)
     * 이외의 그룹권한을 가진 계정들은 청소년상담1388 DB에 접속 불가능하도록 처리
     */
    if (userGroupAuthrt == 310) {
        loginId = "B2022530";
        loginRole = 1;
    } else if (userGroupAuthrt == 320) {
        loginId = "B2022530";
        loginRole = 2;
    } else {
        loginId = "E2023019";
        loginRole = 3;
    }
    
    window.open("http://db.cyber1388.kr/login/login-sso-process.asp?textUserId=" + loginId + "&textAdminLevel=" + loginRole + "&hidSERVER=" + hidSERVER, "청소년 지원을 위한 종합DB", "target='_blank'");
        
    mdiClose();
    
}

function mdiClose() {
    
    /** @type cpr.controls.MDIFolder */
    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
    var appId = app.id;
    
    if (appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
        
    }
    
    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}