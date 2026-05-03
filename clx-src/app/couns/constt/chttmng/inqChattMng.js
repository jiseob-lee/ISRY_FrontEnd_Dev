/************************************************
 * @파일명 : inqChattMng.js
 * @프로그램명 :  
 * @작성자 : Hee Sung Yoon
 * @작성일자: 2022. 10. 06.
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
function doList(psStatus){

	//조회 서브미션 호출
	/*
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
	});
	*/
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    util.Submit.send(app, "existsGitpleID", function(pbSuccess){

        var GITPLE_ID = app.lookup("gitpleID").getValue("GITPLE_ID");
        if(!ValueUtil.isNull(GITPLE_ID)){
            util.Submit.send(app, "subOnload", function(pbSuccess){
                if(app.lookup("dmUrl").getValue("GITPLE_URL") != ""){
                   window.open(app.lookup("dmUrl").getValue("GITPLE_URL"), "gitple", "target='_blank'");    
                }
                mdiCloes();
            });
        }else{
            util.Msg.alert(app, "등록된 깃플챗 ID가 없습니다.");
        }
    });
    
}

function mdiCloes(){
     /** @type cpr.controls.MDIFolder */
    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
    var appId = app.id;
    if (appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
    }
    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}